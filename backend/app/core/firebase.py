from dataclasses import dataclass
from functools import lru_cache

import jwt
from jwt import PyJWKClient

from app.core.config import get_settings

FIREBASE_JWKS_URL = (
    "https://www.googleapis.com/service_accounts/v1/jwk/"
    "securetoken@system.gserviceaccount.com"
)


@dataclass(frozen=True)
class FirebaseIdentity:
    uid: str
    email: str
    full_name: str
    email_verified: bool


@lru_cache(maxsize=1)
def _get_jwks_client() -> PyJWKClient:
    return PyJWKClient(FIREBASE_JWKS_URL, cache_keys=True, lifespan=3600)


def verify_firebase_id_token(id_token: str) -> FirebaseIdentity:
    """Cryptographically verify a Firebase ID token against Google's JWKS keys."""
    settings = get_settings()
    project_id = settings.firebase_project_id.strip()
    if not project_id:
        raise ValueError("FIREBASE_PROJECT_ID is not configured on the backend.")

    signing_key = _get_jwks_client().get_signing_key_from_jwt(id_token)
    decoded = jwt.decode(
        id_token,
        signing_key.key,
        algorithms=["RS256"],
        audience=project_id,
        issuer=f"https://securetoken.google.com/{project_id}",
    )

    uid = str(decoded.get("sub") or decoded.get("user_id") or "").strip()
    email = str(decoded.get("email") or "").strip().lower()
    if not uid or not email:
        raise ValueError("Firebase token is missing required user subject or email.")

    display_name = str(decoded.get("name") or "").strip() or email.split("@")[0]
    return FirebaseIdentity(
        uid=uid,
        email=email,
        full_name=display_name,
        email_verified=bool(decoded.get("email_verified", False)),
    )
