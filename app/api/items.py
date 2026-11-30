"""Items CRUD endpoints with image upload and CLIP task scheduling."""

import os
import uuid
from logging import getLogger
from typing import Annotated, List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Request, UploadFile, status
from loguru import logger
from pydantic import Field
from sqlmodel import Session, select

from app.core.dependencies import get_current_user
from app.core.security import decode_access_token
from app.db.models import Category, Item, ItemBoost, ItemStatus, Match, Role, User
from app.db.session import get_session
from app.services.ai_matcher import match_score, vectorize_image_bytes, vectorize_text
from app.workers.tasks import generate_item_embedding, run_matching_sweep

router = APIRouter(prefix="/api/items", tags=["items"])
_TITLE_MAX = 100
_DESC_MAX = 1000


def _get_image_public_url(file: UploadFile, request: Request) -> str:
    """
    Save uploaded image file locally and return public URL.

    Validates file size and MIME type before accepting.
    Uses the request's Host header to construct the URL, so it works
    across localhost, staging, and production domains.

    Args:
        file: FastAPI UploadFile object.
        request: FastAPI Request object (for Host header).

    Returns:
        Public HTTP(S) URL to the saved file.

    Raises:
        ValueError: If file size exceeds limit or MIME type is not allowed.

    Note:
        The file is kept indefinitely until an external cleaner runs.
        For production, a background job should gc uploads older than X days.
    """
    from app.core.config import settings

    # Allowed MIME types and extensions for images.
    ALLOWED_MIMES = {"image/jpeg", "image/png", "image/webp"}
    ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
    MAX_SIZE_BYTES = settings.max_upload_size_mb * 1024 * 1024

    # Validate MIME type.
    if file.content_type not in ALLOWED_MIMES:
        raise ValueError(
            f"File type not allowed: {file.content_type}. "
            f"Allowed: {', '.join(ALLOWED_MIMES)}"
        )

    # Validate file extension.
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(
            f"File extension not allowed: {ext}. "
            f"Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    # Create a unique identifier for this file.
    file_id = str(uuid.uuid4())

    # Temporary directory inside the project root for storing local uploads.
    upload_dir = os.path.join(os.getcwd(), "uploads")
    os.makedirs(upload_dir, exist_ok=True)

    local_path = os.path.join(upload_dir, f"{file_id}{ext}")

    # Write file with size limit check.
    total_size = 0
    with open(local_path, "wb") as f:
        for chunk in file.file:
            total_size += len(chunk)
            if total_size > MAX_SIZE_BYTES:
                # Clean up partial file.
                f.close()
                os.remove(local_path)
                raise ValueError(
                    f"File exceeds maximum size of {settings.max_upload_size_mb}MB"
                )
            f.write(chunk)

    # Build URL using the request's Host header to support any domain/port.
    # Preserves https/http based on request scheme.
    host = request.headers.get("host", "localhost:8000")
    scheme = request.url.scheme
    public_url = f"{scheme}://{host}/uploads/{file_id}{ext}"
    return public_url


def _create_item_with_status(
    title: str,
    description: str,
    category: Category,
    location: str,
    status: ItemStatus,
    color: Optional[str],
    brand: Optional[str],
    file: Optional[UploadFile],
    current_user: User,
    session: Session,
    request: Request,
) -> dict:
    """Unified item creation for lost/found, differing only in status."""
    image_urls: list[str] = []
    if file:
        public_url = _get_image_public_url(file, request)
        image_urls.append(public_url)

    item = Item(
        title=title,
        description=description,
        category=category,
        color=color,
        brand=brand,
        location=location,
        status=status,
        image_urls=image_urls,
        owner_id=current_user.id,
    )

    try:
        session.add(item)
        session.commit()
        session.refresh(item)

        logger.info("Created %s item %s (owner=%s)", status.value, item.id, current_user.id)

        # Generate embedding synchronously (single-process SQLite architecture).
        # The Celery worker infrastructure exists but is not used; matching is
        # kept synchronous to avoid Redis broker dependency for the current deployment.
        try:
            generate_item_embedding(item.id)
            logger.debug("Generated CLIP embedding for item %s", item.id)
        except Exception as e:
            logger.error("Failed to generate embedding for item %s: %s", item.id, e)
            # Item created but no embedding - user can still see it, just no matches yet

        # Run matching sweep synchronously (same reasoning as embedding above).
        try:
            run_matching_sweep(item.id)
            logger.debug("Ran matching sweep for item %s", item.id)
        except Exception as e:
            logger.error("Failed to run matching sweep for item %s: %s", item.id, e)
    except Exception as e:
        session.rollback()
        logger.error("Failed to create item: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create item: {str(e)}"
        )

    return {"id": item.id, "title": item.title}


@router.post(
    "/lost",
    status_code=status.HTTP_201_CREATED,
    summary="Report a lost item",
)
def create_lost_item(
    request: Request,
    title: Annotated[str, Field(min_length=1, max_length=_TITLE_MAX), Form()],
    description: Annotated[str, Field(max_length=_DESC_MAX), Form()],
    category: Annotated[Category, Form()],
    location: Annotated[str, Form()],
    color: Annotated[Optional[str], Form()] = None,
    brand: Annotated[Optional[str], Form()] = None,
    image: Annotated[Optional[UploadFile], File()] = None,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Create a new lost item with an optional attached photo."""
    return _create_item_with_status(
        title, description, category, location, ItemStatus.LOST,
        color, brand, image, current_user, session, request
    )


@router.post(
    "/found",
    status_code=status.HTTP_201_CREATED,
    summary="Report a found item",
)
def create_found_item(
    request: Request,
    title: Annotated[str, Field(min_length=1, max_length=_TITLE_MAX), Form()],
    description: Annotated[str, Field(max_length=_DESC_MAX), Form()],
    category: Annotated[Category, Form()],
    location: Annotated[str, Form()],
    color: Annotated[Optional[str], Form()] = None,
    brand: Annotated[Optional[str], Form()] = None,
    image: Annotated[Optional[UploadFile], File()] = None,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Create a new found item with an optional attached photo."""
    return _create_item_with_status(
        title, description, category, location, ItemStatus.FOUND,
        color, brand, image, current_user, session, request
    )


def _optional_user_id(request: Request) -> Optional[int]:
    """Extract user ID from Bearer token if present, otherwise return None."""
    auth_header = request.headers.get("authorization", "")
    if not auth_header.lower().startswith("bearer "):
        return None
    token = auth_header.split(" ", 1)[1].strip()
    try:
        payload = decode_access_token(token)
        return int(payload.sub) if payload.sub is not None else None
    except Exception:
        return None


@router.get(
    "/",
    response_model=list[dict],
    summary="List items with optional filters",
)
def list_items(
    request: Request,
    status: Optional[ItemStatus] = None,
    category: Optional[Category] = None,
    color: Optional[str] = None,
    brand: Optional[str] = None,
    sort_by: str = "date_reported",
    order: str = "desc",
    page: int = 1,
    size: int = Query(default=50, ge=1, le=100),
    session: Session = Depends(get_session),
):
    """Retrieve items with optional filtering and pagination.
    
    Query parameters:
    - status: "lost" or "found"
    - category: "electronics", "clothing", "accessory", "document", "other"
    - color: filter by color (e.g., "blue")
    - brand: filter by brand (e.g., "Nike")
    - sort_by: "date_reported" or "title" (default: "date_reported")
    - order: "asc" or "desc" (default: "desc")
    - page: page number (default: 1)
    - size: items per page (default: 50)
    """
    stmt = select(Item)
    
    # Apply filters
    if status is not None:
        stmt = stmt.where(Item.status == status)
    if category is not None:
        stmt = stmt.where(Item.category == category)
    if color is not None:
        stmt = stmt.where(Item.color.ilike(f"%{color}%"))
    if brand is not None:
        stmt = stmt.where(Item.brand.ilike(f"%{brand}%"))
    
    # Apply sorting
    if sort_by == "title":
        stmt = stmt.order_by(Item.title.desc() if order == "desc" else Item.title.asc())
    else:  # default to date_reported
        stmt = stmt.order_by(Item.date_reported.desc() if order == "desc" else Item.date_reported.asc())
    
    # Apply pagination
    stmt = stmt.offset((page - 1) * size).limit(size)
    items = list(session.exec(stmt).all())

    # Enrich items with match scores if available
    if items:
        item_ids = tuple(i.id for i in items)
        # LIMIT: only get latest match per item to prevent memory issues
        # Use subquery to get most recent match_id per item_id (max id = newest;
        # id tiebreaker makes the choice deterministic when created_at ties)
        from sqlalchemy import func
        latest_match_subq = (
            select(
                Match.item_id,
                func.max(Match.id).label('latest_match_id')
            )
            .where(Match.item_id.in_(item_ids))
            .group_by(Match.item_id)
            .subquery()
        )
        
        match_stmt = (
            select(Match)
            .join(
                latest_match_subq,
                (Match.item_id == latest_match_subq.c.item_id) &
                (Match.id == latest_match_subq.c.latest_match_id)
            )
        )
        matches = list(session.exec(match_stmt).all())

        # Group matches by item_id (now guaranteed one per item)
        matches_by_item_id = {m.item_id: m for m in matches}

        # Batch fetch all candidate items in one query
        candidate_ids = [m.candidate_id for m in matches_by_item_id.values()]
        candidates_map = {}
        if candidate_ids:
            candidates_stmt = select(Item).where(Item.id.in_(candidate_ids))
            candidates = session.exec(candidates_stmt).all()
            candidates_map = {c.id: c for c in candidates}

        # Batch fetch boost counts + current user's boosts + author names
        boost_rows = session.exec(
            select(ItemBoost.item_id, func.count(ItemBoost.id))
            .where(ItemBoost.item_id.in_(item_ids))
            .group_by(ItemBoost.item_id)
        ).all()
        boost_counts = {row[0]: int(row[1]) for row in boost_rows}

        current_user_id = _optional_user_id(request)
        user_boosted_ids = set()
        if current_user_id is not None:
            user_boosted_ids = set(
                session.exec(
                    select(ItemBoost.item_id).where(
                        ItemBoost.item_id.in_(item_ids),
                        ItemBoost.user_id == current_user_id,
                    )
                ).all()
            )

        owner_ids = list({i.owner_id for i in items if i.owner_id is not None})
        owners_map = {}
        if owner_ids:
            owners = session.exec(select(User).where(User.id.in_(owner_ids))).all()
            owners_map = {u.id: (u.full_name or u.email.split("@")[0]) for u in owners}

        enriched_items = []
        for item in items:
            match_obj = matches_by_item_id.get(item.id)
            match_list = None
            if match_obj:
                candidate = candidates_map.get(match_obj.candidate_id)
                if candidate and (
                    (item.status == ItemStatus.LOST and candidate.status == ItemStatus.FOUND)
                    or (item.status == ItemStatus.FOUND and candidate.status == ItemStatus.LOST)
                ):
                    match_list = [{
                        'candidate_id': candidate.id,
                        'candidate_title': candidate.title,
                        'score': float(match_obj.score),
                        'label': 'Best match',
                    }]

            item_data = item.model_dump(exclude={"clip_embedding"})
            item_data['match_scores'] = match_list
            item_data['boost_count'] = boost_counts.get(item.id, 0)
            item_data['boosted_by_me'] = item.id in user_boosted_ids
            item_data['author_name'] = owners_map.get(item.owner_id)
            enriched_items.append(item_data)

        return enriched_items

    return [item.model_dump() for item in items]


@router.get(
    "/search",
    response_model=list[Item],
    summary="Search items by text query",
)
def search_items(
    q: str,
    status: Optional[ItemStatus] = None,
    category: Optional[Category] = None,
    page: int = 1,
    size: int = Query(default=50, ge=1, le=100),
    session: Session = Depends(get_session),
):
    """
    Search items by title, description, brand, or color using text matching.

    Query parameters:
    - q: Search query (required) – searches title, description, brand, color
    - status: Filter by "lost" or "found" (optional)
    - category: Filter by category (optional)
    - page: Page number (default: 1)
    - size: Items per page (default: 50)
    """
    if not q or len(q.strip()) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Search query must be at least 2 characters",
        )

    search_pattern = f"%{q}%"

    # Build query with text matching
    stmt = select(Item).where(
        (Item.title.ilike(search_pattern)) |
        (Item.description.ilike(search_pattern)) |
        (Item.brand.ilike(search_pattern)) |
        (Item.color.ilike(search_pattern))
    )

    # Apply filters
    if status is not None:
        stmt = stmt.where(Item.status == status)
    if category is not None:
        stmt = stmt.where(Item.category == category)

    # Apply pagination
    stmt = stmt.order_by(Item.date_reported.desc()).offset((page - 1) * size).limit(size)

    items = session.exec(stmt).all()
    return [i.model_dump(exclude={"clip_embedding"}) for i in items]


@router.get("/{item_id}", summary="Get an item by ID")
def read_item(item_id: int, session: Session = Depends(get_session)):
    item = session.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    return item.model_dump(exclude={"clip_embedding"})


@router.post("/{item_id}/boost", summary="Toggle boost (like) on an item")
def toggle_item_boost(
    item_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Toggle a boost/like for the current user on an item and return the updated count."""
    from sqlalchemy import func

    item = session.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")

    existing = session.exec(
        select(ItemBoost).where(
            ItemBoost.item_id == item_id,
            ItemBoost.user_id == current_user.id,
        )
    ).first()

    if existing:
        session.delete(existing)
        boosted = False
    else:
        session.add(ItemBoost(item_id=item_id, user_id=current_user.id))
        boosted = True

    session.commit()

    count = session.exec(
        select(func.count(ItemBoost.id)).where(ItemBoost.item_id == item_id)
    ).one()

    return {"item_id": item_id, "boost_count": int(count), "boosted": boosted}


@router.delete("/{item_id}", summary="Delete an item (owner or admin only)")
def delete_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    item = session.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    if item.owner_id != current_user.id and current_user.role != Role.ADMIN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your item")
    for boost in session.exec(select(ItemBoost).where(ItemBoost.item_id == item_id)).all():
        session.delete(boost)
    session.delete(item)
    session.commit()
    return {"detail": "Item deleted"}


@router.get(
    "/{item_id}/match-result",
    summary="Get the latest AI match score for this item",
)
def get_match_result(item_id: int, session: Session = Depends(get_session)):
    """
    Retrieve the latest CLIP match result for an item.
    
    Returns the best-matching candidate item and its similarity score (0-100).
    If no match has been computed yet, returns 404.
    """
    from app.db.models import Match
    
    item = session.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    
    # Get the latest match for this item
    stmt = select(Match).where(Match.item_id == item_id).order_by(Match.created_at.desc())
    latest_match = session.exec(stmt).first()
    
    if not latest_match:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No match computed yet. Please wait for AI processing to complete.",
        )
    
    # Fetch the candidate item details
    candidate = session.get(Item, latest_match.candidate_id)
    
    return {
        "candidate_id": latest_match.candidate_id,
        "candidate_title": candidate.title if candidate else "Unknown",
        "score": latest_match.score,
        "created_at": latest_match.created_at,
    }


@router.post(
    "/ai-search",
    response_model=list[dict],
    summary="Find similar items by CLIP image and/or text query",
)
def ai_search_items(
    query: Annotated[Optional[str], Form()] = None,
    image: Annotated[Optional[UploadFile], File()] = None,
    limit: int = Query(default=5, ge=1, le=10),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """
    Rank items by CLIP similarity to an uploaded image and/or a text query.

    - ``query`` (optional form field): free-text description of the item.
    - ``image`` (optional file): a photo of the item (JPEG/PNG/WEBP).
    - ``limit``: how many top matches to return (1-10, default 5).

    Provide at least one of ``query`` or ``image``. The query is embedded with
    the same local CLIP model used for item matching, then compared (cosine)
    against every item that already has a stored embedding. Results are the
    closest items, each carrying an ``ai_score`` (0-100).
    """
    text = (query or "").strip()
    if not text and image is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide a text query and/or an image",
        )

    # Build the query embedding (prefer image, fall back to text).
    q_embedding: Optional[List[float]] = None
    if image is not None:
        from io import BytesIO
        from PIL import Image as PILImage
        from app.core.config import settings

        allowed_mimes = {"image/jpeg", "image/png", "image/webp"}
        if image.content_type not in allowed_mimes:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Image type not allowed: {image.content_type}. "
                      f"Allowed: {', '.join(allowed_mimes)}",
            )
        data = image.file.read()
        max_bytes = settings.max_upload_size_mb * 1024 * 1024
        if len(data) > max_bytes:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Image exceeds maximum size of {settings.max_upload_size_mb}MB",
            )
        try:
            PILImage.open(BytesIO(data)).verify()
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Could not read that image file — try a different photo",
            )
        q_embedding = vectorize_image_bytes(data)
    if q_embedding is None:
        q_embedding = vectorize_text(text, "")

    # Zero-vector means CLIP is unavailable; ranking would be meaningless.
    if not any(q_embedding):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI matching is unavailable right now (CLIP not loaded)",
        )

    candidates = session.exec(
        select(Item).where(Item.clip_embedding.is_not(None))
    ).all()

    results: list[dict] = []
    for item in candidates:
        emb = item.clip_embedding
        if not any(emb):
            continue  # skip fallback zero-vector items (score would be a flat 50)
        score = match_score(q_embedding, emb)
        data = item.model_dump()
        data["ai_score"] = round(score, 2)
        results.append(data)

    results.sort(key=lambda r: r["ai_score"], reverse=True)
    return results[:limit]