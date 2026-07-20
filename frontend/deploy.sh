#!/bin/bash

# Deployment script for RPM Platform Frontend
# This script builds and deploys the frontend application

set -e

echo "🚀 Starting RPM Platform Frontend Deployment..."

# Check if we're in the correct directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the frontend directory."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm ci --production=false

# Run type checking
echo "🔍 Running type checking..."
npm run type-check

# Build the application
echo "🏗️ Building application..."
npm run build

# Check if build was successful
if [ ! -d "dist" ]; then
    echo "❌ Error: Build failed - dist directory not found."
    exit 1
fi

# Get build size
echo "📊 Build statistics:"
du -sh dist/
echo "Files in dist:"
ls -la dist/

# Copy environment variables if needed
if [ -f ".env.production" ]; then
    echo "🔧 Production environment variables found"
    cp .env.production dist/
fi

# Create deployment info
echo "📝 Creating deployment info..."
cat > dist/deployment-info.json << EOF
{
  "buildTime": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "version": "$(npm pkg get version)",
  "environment": "production",
  "buildSize": "$(du -sh dist | cut -f1)"
}
EOF

echo "✅ Frontend deployment completed successfully!"
echo "📁 Build output available in: ./dist"
echo "🌐 Ready for deployment to production server"

# Optional: Deploy to specific platform
if [ "$1" = "vercel" ]; then
    echo "🚀 Deploying to Vercel..."
    vercel --prod
elif [ "$1" = "netlify" ]; then
    echo "🚀 Deploying to Netlify..."
    netlify deploy --prod --dir=dist
elif [ "$1" = "s3" ]; then
    echo "🚀 Deploying to S3..."
    aws s3 sync dist/ s3://$2 --delete
    echo "🌐 Invalidating CloudFront cache..."
    aws cloudfront create-invalidation --distribution-id $3 --paths "/*"
fi
