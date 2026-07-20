#!/bin/bash

# RPM Platform - Production Build Script
echo "🚀 Building RPM Platform for Production..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if required directories exist
if [ ! -d "frontend" ]; then
    print_error "Frontend directory not found!"
    exit 1
fi

if [ ! -d "backend" ]; then
    print_error "Backend directory not found!"
    exit 1
fi

# Frontend Build
echo ""
print_status "Building Frontend..."
cd frontend

# Check Node.js version
NODE_VERSION=$(node --version)
echo "Node.js version: $NODE_VERSION"

# Install dependencies
if [ ! -d "node_modules" ]; then
    print_status "Installing frontend dependencies..."
    npm ci
else
    print_status "Frontend dependencies already installed"
fi

# Build frontend
print_status "Creating production build..."
npm run build

if [ $? -eq 0 ]; then
    print_status "Frontend build successful!"
else
    print_error "Frontend build failed!"
    exit 1
fi

# Backend Build
echo ""
print_status "Building Backend..."
cd ../backend

# Check Python version
PYTHON_VERSION=$(python --version)
echo "Python version: $PYTHON_VERSION"

# Install dependencies
print_status "Installing backend dependencies..."
pip install -r requirements.txt

if [ $? -eq 0 ]; then
    print_status "Backend dependencies installed successfully!"
else
    print_error "Backend dependency installation failed!"
    exit 1
fi

# Test backend imports
print_status "Testing backend imports..."
python -c "import app.main; print('Backend imports successful')"

if [ $? -eq 0 ]; then
    print_status "Backend tests passed!"
else
    print_error "Backend tests failed!"
    exit 1
fi

# Create production zip
echo ""
print_status "Creating production package..."
cd ..

# Create zip with production files
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
ZIP_NAME="rpm-platform-production_${TIMESTAMP}.zip"

# Create zip excluding development files
powershell -Command "
Get-ChildItem -Path '.' -Exclude 'node_modules','*.zip','dist','__pycache__','.git' | 
Compress-Archive -DestinationPath '${ZIP_NAME}' -Force
"

if [ $? -eq 0 ]; then
    print_status "Production package created: ${ZIP_NAME}"
else
    print_error "Failed to create production package!"
    exit 1
fi

# Build summary
echo ""
echo "🎉 Production Build Complete!"
echo ""
echo "📦 Package: ${ZIP_NAME}"
echo "🌐 Frontend: Ready for Vercel deployment"
echo "🔧 Backend: Ready for Render deployment"
echo "📋 Documentation: Check DEPLOYMENT.md"
echo ""
echo "Next steps:"
echo "1. Deploy frontend to Vercel: cd frontend && vercel --prod"
echo "2. Deploy backend to Render: cd backend && render deploy"
echo "3. Configure environment variables in deployment platforms"
echo "4. Test all features in production environment"
echo ""
print_status "Build script completed successfully!"
