from app.db import get_database
from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def list_vitals():
    return {"message": "vitals endpoint — implementation in Day 2"}
