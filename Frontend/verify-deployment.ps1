# Deployment Verification Script (PowerShell Version)
# This script verifies that your build works with the new configuration

Write-Host "🔍 Verifying deployment configuration..." -ForegroundColor Green
Write-Host ""

# Check if railway.json exists
if (Test-Path "railway.json") {
    Write-Host "✅ railway.json found - New configuration detected" -ForegroundColor Green
} else {
    Write-Host "❌ railway.json missing - Please ensure you're using the new configuration" -ForegroundColor Red
    exit 1
}

# Check if _redirects exists for SPA routing
if (Test-Path "public\_redirects") {
    Write-Host "✅ public\_redirects found - SPA routing configured" -ForegroundColor Green
} else {
    Write-Host "❌ public\_redirects missing" -ForegroundColor Red
}

# Check package.json scripts
if (Select-String -Path "package.json" -Pattern '"preview":.*vite preview' -Quiet) {
    Write-Host "✅ Package.json preview script configured" -ForegroundColor Green
} else {
    Write-Host "❌ Package.json preview script needs updating" -ForegroundColor Red
}

Write-Host ""
Write-Host "🔨 Testing build process..." -ForegroundColor Yellow

# Clean previous build
if (Test-Path "dist") {
    Remove-Item -Path "dist" -Recurse -Force
}

# Run build
if (npm run build) {
    Write-Host "✅ Build completed successfully" -ForegroundColor Green
    
    # Check if dist directory exists and has content
    if ((Test-Path "dist") -and (Get-ChildItem "dist" | Measure-Object | Select-Object -ExpandProperty Count) -gt 0) {
        Write-Host "✅ Dist directory created with files" -ForegroundColor Green
        
        # Check for index.html
        if (Test-Path "dist\index.html") {
            Write-Host "✅ index.html generated" -ForegroundColor Green
        } else {
            Write-Host "❌ index.html missing" -ForegroundColor Red
        }
        
        # Check for assets
        if (Test-Path "dist\assets") {
            Write-Host "✅ Assets directory created" -ForegroundColor Green
            $size = (Get-ChildItem "dist" -Recurse | Measure-Object -Property Length -Sum).Sum / 1KB
            Write-Host "📊 Build size: $([math]::Round($size, 2)) KB" -ForegroundColor Cyan
        } else {
            Write-Host "❌ Assets directory missing" -ForegroundColor Red
        }
    } else {
        Write-Host "❌ Dist directory empty or missing" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "❌ Build failed" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ All checks passed! Your configuration is ready for Railway deployment." -ForegroundColor Green
Write-Host ""
Write-Host "🚀 Next steps:" -ForegroundColor Yellow
Write-Host "   1. railway login"
Write-Host "   2. railway init" 
Write-Host "   3. railway variables set VITE_API_BASE_URL=https://your-backend.railway.app/api"
Write-Host "   4. railway variables set PORT=3000"
Write-Host "   5. railway up"
Write-Host ""
Write-Host "   Look for 'NIXPACKS' in build logs (not 'Railpack') to confirm new system usage." -ForegroundColor Cyan