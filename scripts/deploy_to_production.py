#!/usr/bin/env python3
"""
Deploy to Production Script
Automates the complete production deployment process
"""
import os
import sys
import subprocess
import json
from pathlib import Path

class ProductionDeployer:
    """Handle production deployment"""
    
    def __init__(self, server_host, username):
        self.server_host = server_host
        self.username = username
        self.deployment_package = None
    
    def find_deployment_package(self):
        """Find the latest deployment package"""
        import glob
        packages = glob.glob("rpm-platform-deploy-*.tar.gz")
        if packages:
            self.deployment_package = max(packages, key=os.path.getctime)
            print(f"📦 Found deployment package: {self.deployment_package}")
            return True
        else:
            print("❌ No deployment package found. Run 'python scripts/deploy_production.py' first.")
            return False
    
    def upload_to_server(self):
        """Upload deployment package to server"""
        if not self.deployment_package:
            return False
        
        print(f"📤 Uploading {self.deployment_package} to {self.server_host}...")
        
        # Using SCP for upload
        upload_cmd = f"scp {self.deployment_package} {self.username}@{self.server_host}:/tmp/"
        
        try:
            result = subprocess.run(upload_cmd, shell=True, check=True, capture_output=True, text=True)
            print("✅ Upload completed successfully")
            return True
        except subprocess.CalledProcessError as e:
            print(f"❌ Upload failed: {e}")
            print(f"   Error: {e.stderr}")
            return False
    
    def extract_and_setup(self):
        """Extract files and setup on server"""
        print("📁 Extracting and setting up on server...")
        
        commands = [
            f"ssh {self.username}@{self.server_host} 'cd /tmp && tar -xzf {self.deployment_package}'",
            f"ssh {self.username}@{self.server_host} 'sudo mkdir -p /var/www/rpm-platform'",
            f"ssh {self.username}@{self.server_host} 'sudo cp -r /tmp/rpm-platform-deploy-*/backend/* /var/www/rpm-platform/backend/'",
            f"ssh {self.username}@{self.server_host} 'sudo cp -r /tmp/rpm-platform-deploy-*/frontend/* /var/www/rpm-platform/frontend/'",
            f"ssh {self.username}@{self.server_host} 'sudo cp /tmp/rpm-platform-deploy-*/scripts/* /var/www/rpm-platform/'",
            f"ssh {self.username}@{self.server_host} 'sudo cp /tmp/rpm-platform-deploy-*/nginx.conf /etc/nginx/sites-available/rpm-platform'",
            f"ssh {self.username}@{self.server_host} 'sudo cp /tmp/rpm-platform-deploy-*/rpm-platform.service /etc/systemd/system/'"
        ]
        
        for cmd in commands:
            try:
                result = subprocess.run(cmd, shell=True, check=True, capture_output=True, text=True)
                print(f"✅ Command executed: {cmd.split()[2]}")
            except subprocess.CalledProcessError as e:
                print(f"❌ Command failed: {e}")
                return False
        
        return True
    
    def setup_permissions(self):
        """Set proper permissions on server"""
        print("🔐 Setting up permissions...")
        
        commands = [
            f"ssh {self.username}@{self.server_host} 'sudo chown -R www-data:www-data /var/www/rpm-platform'",
            f"ssh {self.username}@{self.server_host} 'sudo chmod -R 755 /var/www/rpm-platform'",
            f"ssh {self.username}@{self.server_host} 'sudo chmod 600 /var/www/rpm-platform/backend/.env'",
            f"ssh {self.username}@{self.server_host} 'sudo chmod 600 /var/www/rpm-platform/frontend/.env.production'"
        ]
        
        for cmd in commands:
            try:
                result = subprocess.run(cmd, shell=True, check=True, capture_output=True, text=True)
                print("✅ Permissions set")
            except subprocess.CalledProcessError as e:
                print(f"❌ Permission setup failed: {e}")
                return False
        
        return True
    
    def install_dependencies(self):
        """Install backend dependencies on server"""
        print("📦 Installing dependencies...")
        
        commands = [
            f"ssh {self.username}@{self.server_host} 'cd /var/www/rpm-platform/backend && python3 -m venv venv'",
            f"ssh {self.username}@{self.server_host} 'cd /var/www/rpm-platform/backend && source venv/bin/activate && pip install -r requirements.txt'"
        ]
        
        for cmd in commands:
            try:
                result = subprocess.run(cmd, shell=True, check=True, capture_output=True, text=True)
                print("✅ Dependencies installed")
            except subprocess.CalledProcessError as e:
                print(f"❌ Dependency installation failed: {e}")
                return False
        
        return True
    
    def configure_services(self):
        """Configure and start services"""
        print("⚙️ Configuring services...")
        
        commands = [
            f"ssh {self.username}@{self.server_host} 'sudo ln -sf /etc/nginx/sites-available/rpm-platform /etc/nginx/sites-enabled/'",
            f"ssh {self.username}@{self.server_host} 'sudo nginx -t'",
            f"ssh {self.username}@{self.server_host} 'sudo systemctl reload nginx'",
            f"ssh {self.username}@{self.server_host} 'sudo systemctl daemon-reload'",
            f"ssh {self.username}@{self.server_host} 'sudo systemctl enable rpm-platform'",
            f"ssh {self.username}@{self.server_host} 'sudo systemctl start rpm-platform'"
        ]
        
        for cmd in commands:
            try:
                result = subprocess.run(cmd, shell=True, check=True, capture_output=True, text=True)
                print("✅ Services configured")
            except subprocess.CalledProcessError as e:
                print(f"❌ Service configuration failed: {e}")
                return False
        
        return True
    
    def test_deployment(self):
        """Test the deployment"""
        print("🧪 Testing deployment...")
        
        # Test backend health
        try:
            import requests
            response = requests.get(f"https://{self.server_host}/health", timeout=10)
            if response.status_code == 200:
                print("✅ Backend health check passed")
            else:
                print(f"❌ Backend health check failed: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Backend test failed: {e}")
            return False
        
        # Test frontend
        try:
            response = requests.get(f"https://{self.server_host}/", timeout=10)
            if response.status_code == 200:
                print("✅ Frontend test passed")
            else:
                print(f"❌ Frontend test failed: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Frontend test failed: {e}")
            return False
        
        return True
    
    def cleanup(self):
        """Clean up temporary files on server"""
        print("🧹 Cleaning up...")
        
        cleanup_cmd = f"ssh {self.username}@{self.server_host} 'rm -rf /tmp/rpm-platform-deploy-*'"
        
        try:
            result = subprocess.run(cleanup_cmd, shell=True, check=True, capture_output=True, text=True)
            print("✅ Cleanup completed")
        except subprocess.CalledProcessError as e:
            print(f"⚠️ Cleanup failed: {e}")
    
    def deploy(self):
        """Execute complete deployment"""
        print("🚀 RPM Platform Production Deployment")
        print("=" * 50)
        
        steps = [
            ("Finding deployment package", self.find_deployment_package),
            ("Uploading to server", self.upload_to_server),
            ("Extracting and setting up", self.extract_and_setup),
            ("Setting permissions", self.setup_permissions),
            ("Installing dependencies", self.install_dependencies),
            ("Configuring services", self.configure_services),
            ("Testing deployment", self.test_deployment),
            ("Cleaning up", self.cleanup)
        ]
        
        for step_name, step_func in steps:
            print(f"\n📋 {step_name}...")
            if not step_func():
                print(f"❌ Deployment failed at: {step_name}")
                return False
        
        print("\n🎉 Production deployment completed successfully!")
        print(f"\n🌐 Your RPM Platform is now live at: https://{self.server_host}")
        print("\n📋 Next Steps:")
        print("1. Update environment files with real credentials")
        print("2. Configure SSL certificate")
        print("3. Set up monitoring and backups")
        print("4. Test all authentication flows")
        
        return True

def main():
    """Main deployment function"""
    if len(sys.argv) < 3:
        print("Usage: python deploy_to_production.py <server_host> <username>")
        print("Example: python deploy_to_production.py yourdomain.com deploy")
        return False
    
    server_host = sys.argv[1]
    username = sys.argv[2]
    
    deployer = ProductionDeployer(server_host, username)
    return deployer.deploy()

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
