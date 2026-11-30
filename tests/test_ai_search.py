"""AI search endpoint tests: CLIP ranking over stored embeddings (CLIP stubbed)."""
from io import BytesIO

from PIL import Image
from sqlmodel import Session, select

import app.api.items as items_mod
from app.db.models import Category, Item, User

# Corrupt PNG bytes (invalid payload — decodes to nothing PIL can read)
_BAD_PNG = bytes.fromhex(
    "89504e470d0a1a0a0000000d49484452000000010000000108020000000d"
    "871f0000000a4944415478da63f80f00000200015c2593970000000049454e44ae426082"
)


def _good_png() -> bytes:
    buf = BytesIO()
    Image.new("RGB", (64, 64), (30, 30, 200)).save(buf, format="PNG")
    return buf.getvalue()


def _emb(*hot: int) -> list:
    """512-dim unit vector with 1.0 at the given indices (empty = zero-vector)."""
    v = [0.0] * 512
    for i in hot:
        v[i] = 1.0
    return v


def _seed_items(db_engine, items):
    """Seed items straight into the test DB (item creation is CLIP-stubbed in fixtures)."""
    with Session(db_engine) as s:
        owner = s.exec(select(User).where(User.email == "student@example.com")).first()
        for title, emb in items:
            s.add(
                Item(
                    title=title,
                    description="d",
                    category=Category.OTHER,
                    location="Test Loc",
                    owner_id=owner.id,
                    clip_embedding=emb,
                )
            )
        s.commit()


def test_ai_search_text_ranks_by_similarity(client, auth, db_engine, monkeypatch):
    _seed_items(db_engine, [("A", _emb(0)), ("B", _emb(1)), ("zero", _emb())])
    monkeypatch.setattr(items_mod, "vectorize_text", lambda title, desc: _emb(0))

    r = client.post("/api/items/ai-search", headers=auth("student@example.com"), data={"query": "ring"})
    assert r.status_code == 200, r.text
    rows = r.json()
    assert [row["title"] for row in rows] == ["A", "B"], "zero-vector item must be skipped"
    assert rows[0]["ai_score"] == 100.0
    assert rows[1]["ai_score"] == 50.0


def test_ai_search_image_preferred_over_text(client, auth, db_engine, monkeypatch):
    _seed_items(db_engine, [("A", _emb(0)), ("B", _emb(1))])
    monkeypatch.setattr(items_mod, "vectorize_text", lambda title, desc: _emb(0))
    monkeypatch.setattr(items_mod, "vectorize_image_bytes", lambda data: _emb(1))

    r = client.post(
        "/api/items/ai-search",
        headers=auth("student@example.com"),
        data={"query": "should be ignored because image is present"},
        files={"image": ("q.png", _good_png(), "image/png")},
    )
    assert r.status_code == 200, r.text
    assert [row["title"] for row in r.json()] == ["B", "A"]


def test_ai_search_rejects_corrupt_image(client, auth, db_engine):
    r = client.post(
        "/api/items/ai-search",
        headers=auth("student@example.com"),
        files={"image": ("bad.png", _BAD_PNG, "image/png")},
    )
    assert r.status_code == 400, r.text
    assert "image" in r.json()["detail"].lower()


def test_ai_search_requires_input(client, auth):
    r = client.post("/api/items/ai-search", headers=auth("student@example.com"))
    assert r.status_code == 400


def test_ai_search_requires_auth(client, auth):
    r = client.post("/api/items/ai-search", data={"query": "x"})
    assert r.status_code == 401


def test_ai_search_zero_vector_query_reports_unavailable(client, auth, db_engine, monkeypatch):
    _seed_items(db_engine, [("A", _emb(0))])
    monkeypatch.setattr(items_mod, "vectorize_text", lambda title, desc: _emb())

    r = client.post("/api/items/ai-search", headers=auth("student@example.com"), data={"query": "ring"})
    assert r.status_code == 503
