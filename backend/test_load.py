"""
Load Testing Suite
Tests application performance under various load conditions
"""

import asyncio
import aiohttp
import time
import statistics
from datetime import datetime, timedelta
from typing import List, Dict, Any
import json
import random

class LoadTester:
    def __init__(self, base_url: str = "http://localhost:8000"):
        self.base_url = base_url
        self.results = []
        
    async def single_request(self, session: aiohttp.ClientSession, endpoint: str, method: str = "GET", data: Dict = None) -> Dict:
        """Execute a single request and measure performance"""
        start_time = time.time()
        
        try:
            if method == "GET":
                async with session.get(f"{self.base_url}{endpoint}") as response:
                    content = await response.text()
                    status_code = response.status
            elif method == "POST":
                async with session.post(f"{self.base_url}{endpoint}", json=data) as response:
                    content = await response.text()
                    status_code = response.status
            else:
                raise ValueError(f"Unsupported method: {method}")
            
            end_time = time.time()
            response_time = (end_time - start_time) * 1000  # Convert to milliseconds
            
            return {
                "endpoint": endpoint,
                "method": method,
                "status_code": status_code,
                "response_time_ms": response_time,
                "timestamp": start_time,
                "success": 200 <= status_code < 400
            }
            
        except Exception as e:
            end_time = time.time()
            response_time = (end_time - start_time) * 1000
            
            return {
                "endpoint": endpoint,
                "method": method,
                "status_code": 0,
                "response_time_ms": response_time,
                "timestamp": start_time,
                "success": False,
                "error": str(e)
            }
    
    async def concurrent_requests(self, endpoint: str, concurrent_users: int, requests_per_user: int) -> List[Dict]:
        """Execute concurrent requests"""
        print(f"🚀 Testing {endpoint} with {concurrent_users} concurrent users, {requests_per_user} requests each...")
        
        async with aiohttp.ClientSession() as session:
            tasks = []
            
            for user in range(concurrent_users):
                for request in range(requests_per_user):
                    task = self.single_request(session, endpoint)
                    tasks.append(task)
            
            results = await asyncio.gather(*tasks)
            return results
    
    def analyze_results(self, results: List[Dict], test_name: str) -> Dict:
        """Analyze test results"""
        successful_requests = [r for r in results if r["success"]]
        failed_requests = [r for r in results if not r["success"]]
        
        if successful_requests:
            response_times = [r["response_time_ms"] for r in successful_requests]
            avg_response_time = statistics.mean(response_times)
            median_response_time = statistics.median(response_times)
            min_response_time = min(response_times)
            max_response_time = max(response_times)
            p95_response_time = statistics.quantiles(response_times, n=20)[18] if len(response_times) > 20 else max(response_times)
            p99_response_time = statistics.quantiles(response_times, n=100)[98] if len(response_times) > 100 else max(response_times)
        else:
            avg_response_time = median_response_time = min_response_time = max_response_time = p95_response_time = p99_response_time = 0
        
        total_requests = len(results)
        success_rate = (len(successful_requests) / total_requests) * 100 if total_requests > 0 else 0
        
        analysis = {
            "test_name": test_name,
            "total_requests": total_requests,
            "successful_requests": len(successful_requests),
            "failed_requests": len(failed_requests),
            "success_rate_percent": success_rate,
            "response_time_ms": {
                "average": avg_response_time,
                "median": median_response_time,
                "min": min_response_time,
                "max": max_response_time,
                "p95": p95_response_time,
                "p99": p99_response_time
            },
            "requests_per_second": total_requests / (max(r["timestamp"] for r in results) - min(r["timestamp"] for r in results)) if len(results) > 1 else 0,
            "errors": [{"error": r.get("error", "Unknown error"), "count": failed_requests.count(r)} for r in failed_requests]
        }
        
        return analysis
    
    async def test_health_endpoint(self):
        """Test health endpoint performance"""
        print("\n🏥 Testing Health Endpoint...")
        
        results = await self.concurrent_requests("/health", concurrent_users=10, requests_per_user=5)
        analysis = self.analyze_results(results, "Health Endpoint")
        
        print(f"✅ Health Endpoint: {analysis['success_rate_percent']:.1f}% success rate")
        print(f"📊 Avg Response Time: {analysis['response_time_ms']['average']:.1f}ms")
        print(f"📈 Requests/sec: {analysis['requests_per_second']:.1f}")
        
        return analysis
    
    async def test_api_endpoints(self):
        """Test various API endpoints"""
        print("\n🔌 Testing API Endpoints...")
        
        endpoints = [
            "/api/v1/patients",
            "/api/v1/doctors", 
            "/api/v1/appointments",
            "/api/v1/vitals"
        ]
        
        results = []
        
        for endpoint in endpoints:
            try:
                endpoint_results = await self.concurrent_requests(endpoint, concurrent_users=5, requests_per_user=3)
                analysis = self.analyze_results(endpoint_results, f"API - {endpoint}")
                results.append(analysis)
                
                print(f"✅ {endpoint}: {analysis['success_rate_percent']:.1f}% success rate")
                print(f"📊 Avg Response Time: {analysis['response_time_ms']['average']:.1f}ms")
                
            except Exception as e:
                print(f"❌ {endpoint}: Failed - {str(e)}")
        
        return results
    
    async def test_stress_load(self):
        """Test application under stress load"""
        print("\n💪 Testing Stress Load...")
        
        # Gradually increase load
        load_levels = [
            {"users": 10, "requests": 5},
            {"users": 25, "requests": 4},
            {"users": 50, "requests": 3},
            {"users": 100, "requests": 2}
        ]
        
        stress_results = []
        
        for level in load_levels:
            print(f"📈 Testing with {level['users']} concurrent users...")
            
            try:
                results = await self.concurrent_requests("/health", level["users"], level["requests"])
                analysis = self.analyze_results(results, f"Stress - {level['users']} users")
                stress_results.append(analysis)
                
                print(f"✅ {level['users']} users: {analysis['success_rate_percent']:.1f}% success rate")
                print(f"📊 Avg Response Time: {analysis['response_time_ms']['average']:.1f}ms")
                
                # If success rate drops below 95%, stop increasing load
                if analysis['success_rate_percent'] < 95:
                    print(f"⚠️  Success rate dropped below 95%, stopping stress test")
                    break
                    
                # Wait between load levels
                await asyncio.sleep(2)
                
            except Exception as e:
                print(f"❌ {level['users']} users: Failed - {str(e)}")
                break
        
        return stress_results
    
    async def test_sustained_load(self):
        """Test application under sustained load"""
        print("\n⏱️  Testing Sustained Load...")
        
        duration_seconds = 60  # 1 minute test
        requests_per_second = 10
        
        start_time = time.time()
        results = []
        
        async with aiohttp.ClientSession() as session:
            while time.time() - start_time < duration_seconds:
                # Make requests at the specified rate
                tasks = []
                for _ in range(requests_per_second):
                    task = self.single_request(session, "/health")
                    tasks.append(task)
                
                batch_results = await asyncio.gather(*tasks)
                results.extend(batch_results)
                
                # Wait for 1 second before next batch
                await asyncio.sleep(1)
        
        analysis = self.analyze_results(results, "Sustained Load")
        
        print(f"✅ Sustained Load: {analysis['success_rate_percent']:.1f}% success rate")
        print(f"📊 Avg Response Time: {analysis['response_time_ms']['average']:.1f}ms")
        print(f"📈 Total Requests: {analysis['total_requests']}")
        print(f"⏱️  Duration: {duration_seconds} seconds")
        
        return analysis
    
    async def test_memory_usage(self):
        """Test memory usage under load"""
        print("\n🧠 Testing Memory Usage...")
        
        # This would ideally use psutil to monitor memory
        # For now, we'll simulate by making many requests
        memory_results = []
        
        for i in range(5):
            print(f"📊 Memory test iteration {i+1}/5...")
            
            results = await self.concurrent_requests("/health", concurrent_users=20, requests_per_user=5)
            analysis = self.analyze_results(results, f"Memory Test {i+1}")
            memory_results.append(analysis)
            
            # Wait between iterations
            await asyncio.sleep(3)
        
        # Check if performance degrades over time
        response_times = [r["response_time_ms"]["average"] for r in memory_results]
        if len(response_times) > 1:
            degradation = (response_times[-1] - response_times[0]) / response_times[0] * 100
            print(f"📉 Performance degradation: {degradation:.1f}%")
        
        return memory_results
    
    async def run_all_tests(self):
        """Run all load tests"""
        print("🚀 Starting Comprehensive Load Testing...")
        print(f"Target: {self.base_url}")
        print("=" * 60)
        
        all_results = {}
        
        # Run all tests
        all_results["health_endpoint"] = await self.test_health_endpoint()
        all_results["api_endpoints"] = await self.test_api_endpoints()
        all_results["stress_load"] = await self.test_stress_load()
        all_results["sustained_load"] = await self.test_sustained_load()
        all_results["memory_usage"] = await self.test_memory_usage()
        
        print("\n" + "=" * 60)
        print("📊 Load Test Summary")
        print("=" * 60)
        
        # Calculate overall metrics
        all_tests = []
        for test_type, results in all_results.items():
            if isinstance(results, list):
                all_tests.extend(results)
            else:
                all_tests.append(results)
        
        total_requests = sum(r["total_requests"] for r in all_tests)
        total_successful = sum(r["successful_requests"] for r in all_tests)
        overall_success_rate = (total_successful / total_requests) * 100 if total_requests > 0 else 0
        
        print(f"Total Requests: {total_requests}")
        print(f"Successful Requests: {total_successful}")
        print(f"Overall Success Rate: {overall_success_rate:.1f}%")
        
        # Performance benchmarks
        avg_response_times = [r["response_time_ms"]["average"] for r in all_tests if r["response_time_ms"]["average"] > 0]
        if avg_response_times:
            overall_avg_response_time = statistics.mean(avg_response_times)
            print(f"Overall Avg Response Time: {overall_avg_response_time:.1f}ms")
        
        return all_results

if __name__ == "__main__":
    async def main():
        tester = LoadTester()
        results = await tester.run_all_tests()
        
        # Save results to file
        with open("load_test_results.json", "w") as f:
            json.dump(results, f, indent=2, default=str)
        
        print(f"\n📄 Detailed results saved to: load_test_results.json")
    
    asyncio.run(main())
