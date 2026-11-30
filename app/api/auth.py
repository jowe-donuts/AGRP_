"""Authentication endpoints: register, verify email, login, and user profile."""

from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
import os
import random
import smtplib
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr
from sqlmodel import Session, select

from app.core.dependencies import get_current_user
from app.core.security import create_access_token, hash_password, verify_password
from app.db.models import Role, User
from app.db.session import get_session

router = APIRouter(prefix="/api/auth", tags=["auth"])

ALLOWED_EMPLOYEE_NUMBERS = {
    code.strip().upper()
    for code in os.getenv(
        "ALLOWED_EMPLOYEE_NUMBERS", "EMP-1001,EMP-1002,EMP-1003,STAFF-01,ADMIN-01"
    ).split(",")
    if code.strip()
}


# -----------------------------------------------------------------------
# Pydantic schemas
# -----------------------------------------------------------------------
class UserCreate(BaseModel):
    """Request body for user registration."""

    email: EmailStr
    password: str
    full_name: Optional[str] = None
<<<<<<< HEAD
    role: Role = Role.STUDENT
    student_id: Optional[str] = None
    employee_number: Optional[str] = None


class VerifyEmailRequest(BaseModel):
    """Request body for verifying a 6-digit email code."""

    email: EmailStr
    code: str


class ResendCodeRequest(BaseModel):
    """Request body for resending a 6-digit email code."""

    email: EmailStr
=======

    # No `role` field: all new accounts start as student.
    # Privilege escalation to staff/admin must happen server-side only.
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c


class UserUpdate(BaseModel):
    """Request body for user profile update."""

    full_name: Optional[str] = None


class RegisterResponse(BaseModel):
    """Response returned when an account is created and awaits email verification."""

    message: str
    email: EmailStr
    role: Role
    requires_verification: bool = True
    dev_verification_code: Optional[str] = None


class TokenResponse(BaseModel):
    """Response for login/verification endpoints."""

    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    """Response for user profile endpoint."""

    id: int
    email: EmailStr
    full_name: Optional[str] = None
    role: Role
    student_id: Optional[str] = None
    employee_number: Optional[str] = None
    is_email_verified: bool = False
    is_active: bool = True


# -----------------------------------------------------------------------
# Helpers
# -----------------------------------------------------------------------
def _generate_verification_code() -> str:
    return f"{random.randint(100000, 999999)}"


def _send_verification_email(to_email: str, code: str) -> Optional[str]:
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASS")
    smtp_from = os.getenv("SMTP_FROM", smtp_user or "noreply@agrp.edu")

    if smtp_host and smtp_user and smtp_pass:
        msg = EmailMessage()
        msg["Subject"] = "Verify your AGRP account email"
        msg["From"] = smtp_from
        msg["To"] = to_email
        msg.set_content(
            f"Your 6-digit verification code is: {code}\n\nThis code expires in 15 minutes."
        )
        with smtplib.SMTP(smtp_host, smtp_port) as server:
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.send_message(msg)
        return None

    print(f"[DEV EMAIL VERIFICATION] {to_email} -> {code}")
    return code


def _issue_verification_code(user: User, session: Session) -> Optional[str]:
    code = _generate_verification_code()
    user.verification_code = code
    user.verification_expires_at = datetime.now(timezone.utc) + timedelta(minutes=15)
    session.add(user)
    session.commit()
    return _send_verification_email(user.email, code)


def _to_user_response(user: User) -> UserResponse:
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        student_id=user.student_id,
        employee_number=user.employee_number,
        is_email_verified=user.is_email_verified,
        is_active=user.is_active,
    )


def _authenticate_user(
    email: str,
    password: str,
    session: Session,
    require_staff: bool = False,
) -> User:
    normalized_email = email.strip().lower()
    user = session.exec(select(User).where(User.email == normalized_email)).first()
    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive",
        )

    if require_staff and user.role not in [Role.STAFF, Role.ADMIN]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Staff or admin privileges required for this portal",
        )

    if not user.is_email_verified:
        dev_code = _issue_verification_code(user, session)
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "code": "EMAIL_NOT_VERIFIED",
                "message": "Email not verified. A new 6-digit verification code has been sent.",
                "email": user.email,
                "dev_verification_code": dev_code,
            },
        )

    return user


# -----------------------------------------------------------------------
# Register
# -----------------------------------------------------------------------
@router.post(
    "/register",
    response_model=RegisterResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new student or staff account and send a verification code",
)
def register(user_in: UserCreate, session: Session = Depends(get_session)):
    """Register a student (with student_id) or staff/admin (with valid employee_number)."""
    normalized_email = user_in.email.strip().lower()
    existing = session.exec(select(User).where(User.email == normalized_email)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    cleaned_student_id: Optional[str] = None
    cleaned_employee_number: Optional[str] = None

    if user_in.role == Role.STUDENT:
        cleaned_student_id = (user_in.student_id or "").strip().upper()
        if not cleaned_student_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Student ID is required for student accounts",
            )
        existing_student = session.exec(
            select(User).where(User.student_id == cleaned_student_id)
        ).first()
        if existing_student:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Student ID is already registered",
            )
    else:
        cleaned_employee_number = (user_in.employee_number or "").strip().upper()
        if not cleaned_employee_number or cleaned_employee_number not in ALLOWED_EMPLOYEE_NUMBERS:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid or unauthorized employee number for staff/admin registration",
            )
        existing_emp = session.exec(
            select(User).where(User.employee_number == cleaned_employee_number)
        ).first()
        if existing_emp:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Employee number is already registered",
            )

    code = _generate_verification_code()
    user = User(
<<<<<<< HEAD
        email=normalized_email,
        hashed_password=hash_password(user_in.password),
        full_name=user_in.full_name.strip() if user_in.full_name else None,
        role=user_in.role,
        student_id=cleaned_student_id,
        employee_number=cleaned_employee_number,
        is_email_verified=False,
        verification_code=code,
        verification_expires_at=datetime.now(timezone.utc) + timedelta(minutes=15),
=======
        email=user_in.email,
        hashed_password=hashed,
        full_name=user_in.full_name,
        role=Role.STUDENT,
>>>>>>> b440306170f733edc1c886a348e16a6ddc730a7c
    )
    session.add(user)
    session.commit()
    session.refresh(user)

    dev_code = _send_verification_email(user.email, code)
    return RegisterResponse(
        message="Account created. Enter the 6-digit verification code sent to your email.",
        email=user.email,
        role=user.role,
        requires_verification=True,
        dev_verification_code=dev_code,
    )


# -----------------------------------------------------------------------
# Verify Email & Resend Code
# -----------------------------------------------------------------------
@router.post("/verify-email", response_model=TokenResponse, summary="Verify 6-digit email code")
def verify_email(payload: VerifyEmailRequest, session: Session = Depends(get_session)):
    """Verify a user's email with their 6-digit code and return a JWT token."""
    normalized_email = payload.email.strip().lower()
    user = session.exec(select(User).where(User.email == normalized_email)).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Account not found")

    if user.is_email_verified:
        access_token = create_access_token(data={"sub": user.id, "role": user.role.value})
        return {"access_token": access_token}

    now = datetime.now(timezone.utc)
    expires = user.verification_expires_at
    if expires and expires.tzinfo is None:
        expires = expires.replace(tzinfo=timezone.utc)

    if (
        not user.verification_code
        or user.verification_code != payload.code.strip()
        or not expires
        or now > expires
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification code",
        )

    user.is_email_verified = True
    user.verification_code = None
    user.verification_expires_at = None
    session.add(user)
    session.commit()
    session.refresh(user)

    access_token = create_access_token(data={"sub": user.id, "role": user.role.value})
    return {"access_token": access_token}


@router.post("/resend-code", summary="Resend 6-digit verification code")
def resend_code(payload: ResendCodeRequest, session: Session = Depends(get_session)):
    """Generate and send a fresh 6-digit verification code."""
    normalized_email = payload.email.strip().lower()
    user = session.exec(select(User).where(User.email == normalized_email)).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Account not found")

    if user.is_email_verified:
        return {"message": "Email is already verified."}

    dev_code = _issue_verification_code(user, session)
    return {
        "message": "A new 6-digit verification code has been sent.",
        "dev_verification_code": dev_code,
    }


# -----------------------------------------------------------------------
# Login (Standard & Dedicated Staff/Admin Portal)
# -----------------------------------------------------------------------
@router.post("/login", response_model=TokenResponse, summary="Obtain a JWT")
def login(
    form: OAuth2PasswordRequestForm = Depends(),
    session: Session = Depends(get_session),
):
    """Authenticate with email/password and return a JWT access token."""
    user = _authenticate_user(form.username, form.password, session, require_staff=False)
    access_token = create_access_token(data={"sub": user.id, "role": user.role.value})
    return {"access_token": access_token}


@router.post("/login/staff", response_model=TokenResponse, summary="Staff/Admin portal login")
def login_staff(
    form: OAuth2PasswordRequestForm = Depends(),
    session: Session = Depends(get_session),
):
    """Authenticate strictly for staff or admin accounts."""
    user = _authenticate_user(form.username, form.password, session, require_staff=True)
    access_token = create_access_token(data={"sub": user.id, "role": user.role.value})
    return {"access_token": access_token}


# -----------------------------------------------------------------------
# User Profile (requires authentication)
# -----------------------------------------------------------------------
@router.get("/me", response_model=UserResponse, summary="Get current user profile")
def read_me(current_user: User = Depends(get_current_user)):
    """Retrieve the authenticated user's profile information."""
    return _to_user_response(current_user)


@router.patch("/me", response_model=UserResponse, summary="Update current user profile")
def update_me(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Update the authenticated user's profile information."""
    if user_update.full_name is not None:
        current_user.full_name = user_update.full_name

    session.add(current_user)
    session.commit()
    session.refresh(current_user)
    return _to_user_response(current_user)


# -----------------------------------------------------------------------
# Get User by ID / Batch (requires admin/staff role)
# -----------------------------------------------------------------------
@router.get("/users/{user_id}", response_model=UserResponse, summary="Get a user by ID")
def read_user(
    user_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Get a user's public profile fields by user ID. Staff/admin can view any user; direct owner can view their own."""
    if current_user.role not in [Role.STAFF, Role.ADMIN] and current_user.id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    return _to_user_response(user)


@router.get("/users", response_model=List[UserResponse], summary="Get multiple users by IDs")
def read_users_batch(
    ids: List[int] = Query(..., description="User IDs, one parameter per id (e.g. ?ids=1&ids=2)"),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Get multiple users' public profile fields in one query (batch lookup for admin)."""
    if current_user.role not in [Role.STAFF, Role.ADMIN]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    if not ids:
        return []

    stmt = select(User).where(User.id.in_(ids))
    users = session.exec(stmt).all()
    return [_to_user_response(u) for u in users]