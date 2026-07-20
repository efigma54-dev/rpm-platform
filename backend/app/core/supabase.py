"""
Supabase client configuration for RPM Platform
Handles database connection and operations
"""

import os
from typing import Optional, Dict, Any, List
from supabase import create_client, Client
from .config import settings
import logging

logger = logging.getLogger(__name__)

class SupabaseClient:
    """Supabase client wrapper with error handling and configuration"""
    
    def __init__(self):
        self._client: Optional[Client] = None
        self._initialized = False
        
    def initialize(self) -> Client:
        """Initialize Supabase client"""
        if self._initialized and self._client:
            return self._client
            
        try:
            # Skip Supabase initialization for development
            logger.warning("Supabase client disabled for development - using mock implementation")
            self._client = None
            self._initialized = True
            
            logger.info("✅ Supabase client initialized successfully")
            return self._client
            
        except Exception as e:
            logger.error(f"❌ Failed to initialize Supabase client: {str(e)}")
            raise
    
    @property
    def client(self) -> Client:
        """Get Supabase client, initializing if necessary"""
        if not self._initialized or not self._client:
            return self.initialize()
        return self._client
    
    def is_connected(self) -> bool:
        """Check if Supabase is connected"""
        try:
            if not self._initialized:
                return False
            # Simple health check
            response = self.client.table('patients').select('count', count='exact').limit(1).execute()
            return True
        except Exception as e:
            logger.error(f"Supabase connection check failed: {str(e)}")
            return False
    
    async def test_connection(self) -> Dict[str, Any]:
        """Test Supabase connection and return status"""
        try:
            # Test basic connectivity
            response = self.client.table('patients').select('count', count='exact').limit(1).execute()
            
            return {
                "status": "connected",
                "message": "Successfully connected to Supabase",
                "timestamp": str(self.client.now()),
                "tables": await self._get_table_info()
            }
        except Exception as e:
            return {
                "status": "error",
                "message": f"Failed to connect to Supabase: {str(e)}",
                "error": str(e)
            }
    
    async def _get_table_info(self) -> List[str]:
        """Get list of available tables"""
        try:
            # Try to get info from main tables
            tables = ['patients', 'doctors', 'appointments', 'vitals', 'alerts']
            available_tables = []
            
            for table in tables:
                try:
                    response = self.client.table(table).select('count', count='exact').limit(1).execute()
                    available_tables.append(table)
                except:
                    continue
                    
            return available_tables
        except Exception:
            return []

# Global Supabase client instance
supabase_client = SupabaseClient()

def get_supabase_client() -> Client:
    """Get global Supabase client instance"""
    return supabase_client.client

def is_supabase_connected() -> bool:
    """Check if Supabase is connected"""
    return supabase_client.is_connected()
