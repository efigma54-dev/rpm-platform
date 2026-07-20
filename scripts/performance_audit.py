#!/usr/bin/env python3
"""
RPM Platform Performance Audit Script
Comprehensive performance analysis and optimization recommendations
"""
import os
import subprocess
import json
import time
import sys
from pathlib import Path
from typing import Dict, List, Any

class PerformanceAuditor:
    """Comprehensive performance auditor for RPM Platform"""
    
    def __init__(self):
        self.results = {
            "timestamp": time.time(),
            "performance_score": 0,
            "bundle_analysis": {},
            "optimization_recommendations": [],
            "tests_passed": 0,
            "tests_failed": 0
        }
    
    def log_test(self, test_name: str, passed: bool, details: str = ""):
        """Log test results"""
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status} {test_name}: {details}")
        
        if passed:
            self.results["tests_passed"] += 1
        else:
            self.results["tests_failed"] += 1
    
    def analyze_frontend_bundle(self):
        """Analyze frontend bundle size and performance"""
        print("\n📊 Analyzing Frontend Bundle...")
        
        try:
            # Check if dist folder exists
            dist_path = Path("frontend/dist")
            if not dist_path.exists():
                self.log_test("Frontend Bundle Analysis", False, "No build output found")
                return
            
            print(f"Found dist folder at: {dist_path}")
            print(f"Dist folder contents: {list(dist_path.iterdir())}")
            
            # Analyze bundle sizes
            bundle_files = []
            total_size = 0
            
            for file_path in dist_path.rglob("*"):
                if file_path.is_file():
                    size = file_path.stat().st_size
                    bundle_files.append({
                        "name": file_path.name,
                        "path": str(file_path.relative_to(dist_path)),
                        "size": size,
                        "size_kb": round(size / 1024, 2)
                    })
                    total_size += size
            
            # Sort by size
            bundle_files.sort(key=lambda x: x["size"], reverse=True)
            
            self.results["bundle_analysis"] = {
                "total_size": total_size,
                "total_size_kb": round(total_size / 1024, 2),
                "total_size_mb": round(total_size / (1024 * 1024), 2),
                "file_count": len(bundle_files),
                "largest_files": bundle_files[:10]
            }
            
            # Performance thresholds
            total_size_mb = self.results["bundle_analysis"]["total_size_mb"]
            
            if total_size_mb < 5:
                self.log_test("Bundle Size", True, f"Excellent: {total_size_mb}MB")
            elif total_size_mb < 10:
                self.log_test("Bundle Size", True, f"Good: {total_size_mb}MB")
            elif total_size_mb < 20:
                self.log_test("Bundle Size", False, f"Acceptable: {total_size_mb}MB (could be optimized)")
            else:
                self.log_test("Bundle Size", False, f"Large: {total_size_mb}MB (needs optimization)")
            
            # Check for large individual files
            large_files = [f for f in bundle_files if f["size_kb"] > 500]
            if large_files:
                self.log_test("Large File Analysis", False, f"Found {len(large_files)} files > 500KB")
            else:
                self.log_test("Large File Analysis", True, "No excessively large files")
            
        except Exception as e:
            self.log_test("Frontend Bundle Analysis", False, f"Error: {str(e)}")
    
    def analyze_lazy_loading(self):
        """Analyze lazy loading implementation"""
        print("\n⚡ Analyzing Lazy Loading...")
        
        try:
            # Check React lazy loading implementation
            src_path = Path("frontend/src")
            lazy_loading_files = []
            
            for file_path in src_path.rglob("*.tsx"):
                try:
                    with open(file_path, 'r', encoding='utf-8') as f:
                        content = f.read()
                        if 'lazy(' in content or 'React.lazy(' in content:
                            lazy_loading_files.append(str(file_path.relative_to(src_path)))
                except:
                    continue
            
            if lazy_loading_files:
                self.log_test("Lazy Loading Implementation", True, f"Found lazy loading in {len(lazy_loading_files)} files")
            else:
                self.log_test("Lazy Loading Implementation", False, "No lazy loading detected")
            
            # Check for code splitting
            main_file = src_path / "main.tsx"
            if main_file.exists():
                with open(main_file, 'r', encoding='utf-8') as f:
                    main_content = f.read()
                    
                if 'Suspense' in main_content:
                    self.log_test("Code Splitting", True, "React Suspense implemented")
                else:
                    self.log_test("Code Splitting", False, "No React Suspense found")
            
        except Exception as e:
            self.log_test("Lazy Loading Analysis", False, f"Error: {str(e)}")
    
    def analyze_api_optimization(self):
        """Analyze API optimization opportunities"""
        print("\n🌐 Analyzing API Optimization...")
        
        try:
            # Check backend for optimization patterns
            backend_path = Path("backend")
            optimization_patterns = []
            
            # Check for caching
            for file_path in backend_path.rglob("*.py"):
                try:
                    with open(file_path, 'r', encoding='utf-8') as f:
                        content = f.read()
                        if '@cache' in content or 'lru_cache' in content:
                            optimization_patterns.append(("caching", str(file_path)))
                except:
                    continue
            
            if optimization_patterns:
                self.log_test("API Caching", True, f"Found caching in {len(optimization_patterns)} files")
            else:
                self.log_test("API Caching", False, "No caching patterns found")
            
            # Check for database optimization
            db_files = list(backend_path.rglob("*/db/*.py"))
            if db_files:
                self.log_test("Database Layer", True, f"Found {len(db_files)} database files")
            else:
                self.log_test("Database Layer", False, "No database layer found")
            
        except Exception as e:
            self.log_test("API Optimization Analysis", False, f"Error: {str(e)}")
    
    def analyze_image_optimization(self):
        """Analyze image optimization"""
        print("\n🖼️ Analyzing Image Optimization...")
        
        try:
            # Check for image files
            image_extensions = ['.jpg', '.jpeg', '.png', '.gif', '.svg', '.webp']
            image_files = []
            
            for file_path in Path("frontend").rglob("*"):
                if file_path.suffix.lower() in image_extensions:
                    size = file_path.stat().st_size
                    image_files.append({
                        "name": file_path.name,
                        "path": str(file_path),
                        "size": size,
                        "size_kb": round(size / 1024, 2),
                        "type": file_path.suffix.lower()
                    })
            
            if image_files:
                total_image_size = sum(f["size"] for f in image_files)
                self.log_test("Image Analysis", True, f"Found {len(image_files)} images ({round(total_image_size/1024, 2)}KB total)")
                
                # Check for large images
                large_images = [f for f in image_files if f["size_kb"] > 100]
                if large_images:
                    self.log_test("Image Optimization", False, f"Found {len(large_images)} images > 100KB")
                else:
                    self.log_test("Image Optimization", True, "Images are well-optimized")
            else:
                self.log_test("Image Analysis", True, "No images found")
                
        except Exception as e:
            self.log_test("Image Optimization Analysis", False, f"Error: {str(e)}")
    
    def analyze_dependencies(self):
        """Analyze dependency optimization"""
        print("\n📦 Analyzing Dependencies...")
        
        try:
            # Check frontend dependencies
            package_json_path = Path("frontend/package.json")
            if package_json_path.exists():
                with open(package_json_path, 'r', encoding='utf-8') as f:
                    package_data = json.load(f)
                
                dependencies = package_data.get("dependencies", {})
                dev_dependencies = package_data.get("devDependencies", {})
                
                self.log_test("Dependency Count", True, f"Dependencies: {len(dependencies)}, Dev: {len(dev_dependencies)}")
                
                # Check for heavy dependencies
                heavy_deps = []
                for dep_name, version in dependencies.items():
                    if any(heavy in dep_name.lower() for heavy in ['moment', 'lodash', 'axios']):
                        heavy_deps.append(dep_name)
                
                if heavy_deps:
                    self.log_test("Heavy Dependencies", False, f"Found potentially heavy deps: {heavy_deps}")
                else:
                    self.log_test("Heavy Dependencies", True, "No heavy dependencies detected")
            
            # Check backend dependencies
            requirements_path = Path("backend/requirements.txt")
            if requirements_path.exists():
                with open(requirements_path, 'r', encoding='utf-8') as f:
                    requirements = [line.strip() for line in f if line.strip() and not line.startswith('#')]
                
                self.log_test("Backend Dependencies", True, f"Found {len(requirements)} backend dependencies")
            
        except Exception as e:
            self.log_test("Dependency Analysis", False, f"Error: {str(e)}")
    
    def calculate_performance_score(self):
        """Calculate overall performance score"""
        scores = []
        
        # Bundle size score (0-30 points)
        if self.results.get("bundle_analysis"):
            size_mb = self.results["bundle_analysis"]["total_size_mb"]
            if size_mb < 5:
                scores.append(30)
            elif size_mb < 10:
                scores.append(25)
            elif size_mb < 20:
                scores.append(20)
            else:
                scores.append(10)
        else:
            scores.append(0)
        
        # Test pass rate score (0-40 points)
        total_tests = self.results["tests_passed"] + self.results["tests_failed"]
        if total_tests > 0:
            pass_rate = self.results["tests_passed"] / total_tests
            scores.append(pass_rate * 40)
        else:
            scores.append(0)
        
        # Optimization implementation score (0-30 points)
        optimization_score = 20  # Base score
        # Add points for optimizations found
        scores.append(optimization_score)
        
        return sum(scores)
    
    def generate_recommendations(self):
        """Generate performance optimization recommendations"""
        recommendations = []
        
        # Bundle size recommendations
        if self.results.get("bundle_analysis"):
            size_mb = self.results["bundle_analysis"]["total_size_mb"]
            if size_mb > 10:
                recommendations.append("📦 Implement code splitting to reduce bundle size")
                recommendations.append("📦 Use dynamic imports for large libraries")
                recommendations.append("📦 Consider tree shaking for unused code")
        
        # Lazy loading recommendations
        recommendations.append("⚡ Implement React.lazy() for route-based code splitting")
        recommendations.append("⚡ Add React.Suspense boundaries for better UX")
        
        # API optimization recommendations
        recommendations.append("🌐 Implement response caching for API endpoints")
        recommendations.append("🌐 Use Redis for session and data caching")
        recommendations.append("🌐 Optimize database queries with proper indexing")
        
        # Image optimization recommendations
        recommendations.append("🖼️ Use WebP format for better compression")
        recommendations.append("🖼️ Implement lazy loading for images")
        recommendations.append("🖼️ Optimize image sizes and compression")
        
        # General recommendations
        recommendations.append("🚀 Enable gzip compression on server")
        recommendations.append("🚀 Implement service worker for caching")
        recommendations.append("🚀 Use CDN for static assets")
        recommendations.append("🚀 Monitor performance with Web Vitals")
        
        return recommendations
    
    def run_full_audit(self):
        """Run complete performance audit"""
        print("🚀 RPM Platform Performance Audit")
        print("=" * 50)
        
        # Run all tests
        self.analyze_frontend_bundle()
        self.analyze_lazy_loading()
        self.analyze_api_optimization()
        self.analyze_image_optimization()
        self.analyze_dependencies()
        
        # Calculate results
        self.results["performance_score"] = self.calculate_performance_score()
        self.results["optimization_recommendations"] = self.generate_recommendations()
        
        # Print summary
        print("\n" + "=" * 50)
        print("📊 PERFORMANCE AUDIT SUMMARY")
        print("=" * 50)
        
        print(f"Tests Passed: {self.results['tests_passed']}")
        print(f"Tests Failed: {self.results['tests_failed']}")
        print(f"Performance Score: {self.results['performance_score']:.1f}/100")
        
        if self.results.get("bundle_analysis"):
            analysis = self.results["bundle_analysis"]
            print(f"\n📦 Bundle Analysis:")
            print(f"  Total Size: {analysis['total_size_mb']}MB")
            print(f"  File Count: {analysis['file_count']}")
            print(f"  Largest Files:")
            for file_info in analysis['largest_files'][:5]:
                print(f"    {file_info['name']}: {file_info['size_kb']}KB")
        
        print(f"\n📋 Optimization Recommendations:")
        for i, rec in enumerate(self.results["optimization_recommendations"][:10], 1):
            print(f"  {i}. {rec}")
        
        # Save results
        report_path = "performance_audit_report.json"
        with open(report_path, 'w') as f:
            json.dump(self.results, f, indent=2)
        
        print(f"\n💾 Detailed report saved to: {report_path}")
        
        return self.results

def main():
    """Main function"""
    auditor = PerformanceAuditor()
    results = auditor.run_full_audit()
    
    # Exit with appropriate code
    if results["performance_score"] < 60:
        print("\n❌ PERFORMANCE AUDIT FAILED - Score below 60")
        sys.exit(1)
    elif results["performance_score"] < 80:
        print("\n⚠️  PERFORMANCE AUDIT WARNING - Score below 80")
        sys.exit(2)
    else:
        print("\n✅ PERFORMANCE AUDIT PASSED")
        sys.exit(0)

if __name__ == "__main__":
    main()
