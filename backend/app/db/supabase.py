from supabase import create_client, Client
from app.core.config import settings
from functools import lru_cache
from app.db.mock_supabase import mock_supabase_client


@lru_cache()
def get_supabase() -> Client:
    # Return mock client for development
    return mock_supabase_client

supabase_client = get_supabase()
