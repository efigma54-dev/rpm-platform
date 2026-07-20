from app.db import get_database
from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def list_alerts():
    return {"message": "alerts endpoint — implementation in Day 2"}
