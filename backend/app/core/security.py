import hashlib
import uuid
from datetime import UTC, datetime, timedelta
from typing import Any
from uuid import UUID

import jwt
from cryptography.fernet import Fernet
from passlib.context import CryptContext

from app.core.config import get_settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_token(
    subject: str,
    workspace_id: str,
    token_type: str,
    expires_delta: timedelta,
    jti: str | None = None,
) -> str:
    settings = get_settings()
    now = datetime.now(UTC)
    payload: dict[str, Any] = {
        "sub": subject,
        "wid": workspace_id,
        "type": token_type,
        "jti": jti or str(uuid.uuid4()),
        "iat": int(now.timestamp()),
        "exp": int((now + expires_delta).timestamp()),
    }
    return jwt.encode(payload, settings.secret_key, algorithm=settings.jwt_algorithm)


def create_access_token(user_id: UUID, workspace_id: UUID) -> str:
    settings = get_settings()
    return create_token(
        subject=str(user_id),
        workspace_id=str(workspace_id),
        token_type="access",
        expires_delta=timedelta(minutes=settings.access_token_expire_minutes),
    )


def create_refresh_token(user_id: UUID, workspace_id: UUID, jti: UUID | None = None) -> str:
    settings = get_settings()
    return create_token(
        subject=str(user_id),
        workspace_id=str(workspace_id),
        token_type="refresh",
        expires_delta=timedelta(days=settings.refresh_token_expire_days),
        jti=str(jti or uuid.uuid4()),
    )


def hash_token(raw_token: str) -> str:
    """Return a SHA-256 hex digest for storing refresh tokens without plaintext persistence."""
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def decode_token(token: str) -> dict[str, Any]:
    settings = get_settings()
    return jwt.decode(token, settings.secret_key, algorithms=[settings.jwt_algorithm])


def encrypt_secret(plaintext: str) -> str:
    settings = get_settings()
    if not settings.token_encryption_key:
        raise ValueError("TOKEN_ENCRYPTION_KEY must be configured to encrypt OAuth tokens.")
    fernet = Fernet(settings.token_encryption_key.encode("utf-8"))
    return fernet.encrypt(plaintext.encode("utf-8")).decode("utf-8")


def decrypt_secret(ciphertext: str) -> str:
    settings = get_settings()
    if not settings.token_encryption_key:
        raise ValueError("TOKEN_ENCRYPTION_KEY must be configured to decrypt OAuth tokens.")
    fernet = Fernet(settings.token_encryption_key.encode("utf-8"))
    return fernet.decrypt(ciphertext.encode("utf-8")).decode("utf-8")
