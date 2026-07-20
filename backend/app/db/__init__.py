"""
Database configuration module
Supports both SQLite and Supabase backends
"""

import os
from typing import Union

# Import SQLite configuration
from .sqlite_config import get_sqlite_connection
from .supabase import get_supabase

def get_database():
    """Get SQLite database connection (default)"""
    return get_sqlite_connection()

__all__ = ['get_database', 'get_supabase']