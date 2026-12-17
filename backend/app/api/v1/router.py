from fastapi import APIRouter

from app.api.v1 import analytics, auth, health, interview, onboarding, persona

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(onboarding.router)
api_router.include_router(interview.router)
api_router.include_router(analytics.router)
api_router.include_router(persona.router)
