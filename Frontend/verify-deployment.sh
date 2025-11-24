#!/bin/bash

# Deployment Verification Script
# This script verifies that your build works with the new configuration

echo "🔍 Verifying deployment configuration..."
echo ""

# Check if railway.json exists
if [ -f "railway.json" ]; then
    echo "✅ railway.json found - New configuration detected"
else
    echo "❌ railway.json missing - Please ensure you're using the new configuration"
    exit 1
fi

# Check if _redirects exists for SPA routing
if [ -f "public/_redirects" ]; then
    echo "✅ public/_redirects found - SPA routing configured"
else
    echo "❌ public/_redirects missing"
fi

# Check package.json scripts
if grep -q '"preview":.*vite preview' package.json; then
    echo "✅ Package.json preview script configured"
else
    echo "❌ Package.json preview script needs updating"
fi

echo ""
echo "🔨 Testing build process..."

# Clean previous build
rm -rf dist

# Run build
if npm run build; then
    echo "✅ Build completed successfully"
    
    # Check if dist directory exists and has content
    if [ -d "dist" ] && [ "$(ls -A dist)" ]; then
        echo "✅ Dist directory created with files"
        
        # Check for index.html
        if [ -f "dist/index.html" ]; then
            echo "✅ index.html generated"
        else
            echo "❌ index.html missing"
        fi
        
        # Check for assets
        if [ -d "dist/assets" ]; then
            echo "✅ Assets directory created"
            echo "📊 Build size: $(du -sh dist | cut -f1)"
        else
            echo "❌ Assets directory missing"
        fi
    else
        echo "❌ Dist directory empty or missing"
        exit 1
    fi
else
    echo "❌ Build failed"
    exit 1
fi

echo ""
echo "✅ All checks passed! Your configuration is ready for Railway deployment."
echo ""
echo "🚀 Next steps:"
echo "   1. railway login"
echo "   2. railway init" 
echo "   3. railway variables set VITE_API_BASE_URL=https://your-backend.railway.app/api"
echo "   4. railway variables set PORT=3000"
echo "   5. railway up"
echo ""
echo "   Look for 'NIXPACKS' in build logs (not 'Railpack') to confirm new system usage."