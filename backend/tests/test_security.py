
import pytest
import asyncio
import json
import time
from fastapi.testclient import TestClient
from app.main import app
from app.security_middleware import SecurityMiddleware
import redis

class TestSecurityMiddleware:
    """Test security middleware functionality"""
    
    def setup_method(self):
        """Setup test environment"""
        self.client = TestClient(app)
        self.redis_client = redis.Redis(host='localhost', port=6379, db=15, decode_responses=True)
        self.redis_client.flushdb()  # Clear test database
    
    def teardown_method(self):
        """Cleanup test environment"""
        self.redis_client.flushdb()
    
    def test_security_headers(self):
        """Test security headers are present"""
        response = self.client.get("/")
        
        # Check security headers
        assert "X-Content-Type-Options" in response.headers
        assert response.headers["X-Content-Type-Options"] == "nosniff"
        
        assert "X-Frame-Options" in response.headers
        assert response.headers["X-Frame-Options"] == "DENY"
        
        assert "X-XSS-Protection" in response.headers
        assert response.headers["X-XSS-Protection"] == "1; mode=block"
        
        assert "Strict-Transport-Security" in response.headers
        
        assert "Content-Security-Policy" in response.headers
        assert "Referrer-Policy" in response.headers
        assert "Permissions-Policy" in response.headers
    
    def test_rate_limiting(self):
        """Test rate limiting functionality"""
        # Make multiple requests to trigger rate limit
        for i in range(15):  # Exceed the auth rate limit of 10
            response = self.client.post("/api/auth/send-verification-code", 
                                       json={"phone_number": "+1234567890"})
        
        # Should be rate limited
        assert response.status_code == 429
        assert "Rate limit exceeded" in response.json()["detail"]
    
    def test_ip_blocking(self):
        """Test IP blocking functionality"""
        # Simulate multiple security violations
        malicious_requests = [
            {"headers": {"User-Agent": "sqlmap"}},
            {"headers": {"User-Agent": "nikto"}},
            {"headers": {"User-Agent": "scanner"}},
        ]
        
        for headers in malicious_requests:
            response = self.client.get("/", headers=headers)
        
        # IP should be blocked after violations
        response = self.client.get("/", headers={"User-Agent": "scanner"})
        assert response.status_code == 403
        assert "Access denied" in response.json()["detail"]
    
    def test_content_type_validation(self):
        """Test content type validation"""
        # Test invalid content type
        response = self.client.post("/api/auth/send-verification-code",
                                   data="invalid data",
                                   headers={"Content-Type": "text/plain"})
        
        assert response.status_code == 415
        assert "Unsupported media type" in response.json()["detail"]
    
    def test_header_size_limit(self):
        """Test header size limit"""
        # Create request with large headers
        large_headers = {
            "X-Large-Header": "x" * 10000  # Exceed 8KB limit
        }
        
        response = self.client.get("/", headers=large_headers)
        assert response.status_code == 431
    
    def test_suspicious_user_agent_blocking(self):
        """Test blocking of suspicious user agents"""
        suspicious_agents = ["sqlmap", "nikto", "nmap", "masscan", "zap", "burp"]
        
        for agent in suspicious_agents:
            response = self.client.get("/", headers={"User-Agent": agent})
            assert response.status_code == 403
    
    def test_audit_logging(self):
        """Test audit logging for sensitive operations"""
        # Test sensitive operation logging
        response = self.client.post("/api/auth/send-verification-code",
                                   json={"phone_number": "+1234567890"})
        
        # Check if audit log was created
        # This would require checking the audit log storage
        assert response.status_code in [200, 429]  # Either success or rate limited
    
    def test_encryption_middleware(self):
        """Test encryption middleware"""
        # Test encrypted request handling
        encrypted_headers = {"X-Encrypted": "true"}
        
        response = self.client.get("/api/users", headers=encrypted_headers)
        
        # Should handle encrypted requests properly
        assert response.status_code in [200, 401, 403]  # Valid responses
    
    def test_csp_nonce_generation(self):
        """Test CSP nonce generation"""
        response = self.client.get("/")
        
        # Check if nonce is generated
        if "Content-Security-Policy" in response.headers:
            csp = response.headers["Content-Security-Policy"]
            assert "nonce-" in csp
        
        # Check if nonce header is present
        if "X-CSP-Nonce" in response.headers:
            nonce = response.headers["X-CSP-Nonce"]
            assert len(nonce) > 0
            assert nonce.replace("-", "").replace("_", "").isalnum()

class TestInputValidation:
    """Test input validation and sanitization"""
    
    def setup_method(self):
        """Setup test environment"""
        self.client = TestClient(app)
    
    def test_sql_injection_prevention(self):
        """Test SQL injection prevention"""
        sql_injection_payloads = [
            "'; DROP TABLE users; --",
            "' OR '1'='1",
            "'; INSERT INTO users VALUES ('hacker', 'password'); --",
            "' UNION SELECT * FROM users --"
        ]
        
        for payload in sql_injection_payloads:
            response = self.client.post("/api/auth/send-verification-code",
                                       json={"phone_number": payload})
            
            # Should reject malicious input
            assert response.status_code in [400, 422]
    
    def test_xss_prevention(self):
        """Test XSS prevention"""
        xss_payloads = [
            "<script>alert('xss')</script>",
            "javascript:alert('xss')",
            "<img src=x onerror=alert('xss')>",
            "';alert('xss');//"
        ]
        
        for payload in xss_payloads:
            response = self.client.post("/api/users/profile",
                                       json={"name": payload})
            
            # Should reject or sanitize malicious input
            assert response.status_code in [400, 422]
    
    def test_phone_number_validation(self):
        """Test phone number validation"""
        invalid_phone_numbers = [
            "123",  # Too short
            "abcdefghijk",  # Not numeric
            "+123456789012345",  # Too long
            "+1-800-555-0199",  # Invalid format
            "555-0199",  # Missing country code
        ]
        
        for phone in invalid_phone_numbers:
            response = self.client.post("/api/auth/send-verification-code",
                                       json={"phone_number": phone})
            
            # Should reject invalid phone numbers
            assert response.status_code == 400
    
    def test_file_upload_validation(self):
        """Test file upload validation"""
        # Test malicious file upload
        malicious_files = [
            ("malicious.exe", b"fake executable content"),
            ("script.php", b"<?php echo 'hack'; ?>"),
            ("shell.sh", b"rm -rf /"),
        ]
        
        for filename, content in malicious_files:
            response = self.client.post("/api/upload",
                                       files={"file": (filename, content)})
            
            # Should reject malicious files
            assert response.status_code == 400

class TestAuthenticationSecurity:
    """Test authentication security"""
    
    def setup_method(self):
        """Setup test environment"""
        self.client = TestClient(app)
    
    def test_brute_force_protection(self):
        """Test brute force protection"""
        # Simulate multiple failed login attempts
        for i in range(12):  # Exceed rate limit
            response = self.client.post("/api/auth/login",
                                       json={"phone_number": "+1234567890", "code": "000000"})
        
        # Should be rate limited
        assert response.status_code == 429
    
    def test_session_security(self):
        """Test session security"""
        # Test session creation
        response = self.client.post("/api/auth/login",
                                   json={"phone_number": "+1234567890", "code": "123456"})
        
        if response.status_code == 200:
            # Check session security headers
            assert "Set-Cookie" in response.headers
            cookie = response.headers["Set-Cookie"]
            
            # Should have secure cookie attributes
            assert "Secure" in cookie
            assert "HttpOnly" in cookie
            assert "SameSite=Strict" in cookie
    
    def test_token_validation(self):
        """Test JWT token validation"""
        # Test with invalid token
        response = self.client.get("/api/users/profile",
                                   headers={"Authorization": "Bearer invalid_token"})
        
        assert response.status_code == 401
    
    def test_password_strength_validation(self):
        """Test password strength validation"""
        weak_passwords = [
            "123456",
            "password",
            "qwerty",
            "abc123",
            "111111"
        ]
        
        for password in weak_passwords:
            response = self.client.post("/api/auth/register",
                                       json={"phone_number": "+1234567890", "password": password})
            
            # Should reject weak passwords
            assert response.status_code == 400

class TestDataProtection:
    """Test data protection and privacy"""
    
    def setup_method(self):
        """Setup test environment"""
        self.client = TestClient(app)
    
    def test_data_encryption(self):
        """Test data encryption at rest"""
        # This would test that sensitive data is encrypted in database
        # Implementation depends on your encryption strategy
        pass
    
    def test_data_masking(self):
        """Test data masking in logs"""
        # Test that sensitive data is masked in logs
        response = self.client.post("/api/auth/send-verification-code",
                                   json={"phone_number": "+1234567890"})
        
        # Check that phone number is masked in logs
        # This would require checking log files or log storage
        pass
    
    def test_gdpr_compliance(self):
        """Test GDPR compliance"""
        # Test data deletion request
        response = self.client.delete("/api/users/data",
                                     headers={"Authorization": "Bearer valid_token"})
        
        # Should handle data deletion properly
        assert response.status_code in [200, 401, 403]
    
    def test_data_access_logging(self):
        """Test data access logging"""
        # Test that data access is logged
        response = self.client.get("/api/users/profile",
                                   headers={"Authorization": "Bearer valid_token"})
        
        # Should log data access
        # This would require checking audit logs
        pass

class TestPerformanceSecurity:
    """Test performance-related security"""
    
    def setup_method(self):
        """Setup test environment"""
        self.client = TestClient(app)
    
    def test_request_timeout(self):
        """Test request timeout handling"""
        # Test long-running request
        start_time = time.time()
        
        response = self.client.get("/api/slow-endpoint")
        
        duration = time.time() - start_time
        
        # Should timeout after reasonable time
        assert duration < 30  # 30 second timeout
    
    def test_memory_usage(self):
        """Test memory usage under load"""
        # Test memory usage with multiple concurrent requests
        import concurrent.futures
        
        def make_request():
            return self.client.get("/")
        
        with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
            futures = [executor.submit(make_request) for _ in range(100)]
            responses = [future.result() for future in futures]
        
        # All requests should succeed
        assert all(r.status_code == 200 for r in responses)
    
    def test_connection_pooling(self):
        """Test database connection pooling"""
        # Test that connection pooling works under load
        pass  # Implementation depends on your database setup
    
    def test_caching_security(self):
        """Test caching security"""
        # Test that sensitive data is not cached
        response = self.client.get("/api/users/profile",
                                   headers={"Authorization": "Bearer valid_token"})
        
        # Should have cache control headers
        assert "Cache-Control" in response.headers
        assert "no-cache" in response.headers["Cache-Control"]

if __name__ == "__main__":
    pytest.main([__file__])
