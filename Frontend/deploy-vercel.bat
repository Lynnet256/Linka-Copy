@echo off
echo 🚀 Starting Vercel Deployment for LinkA Frontend
echo.

cd /d "%~dp0"
echo Current directory: %CD%
echo.

REM Check if build exists
if not exist "dist" (
    echo 🔨 Building application...
    npm run build
    if %errorlevel% neq 0 (
        echo ❌ Build failed!
        pause
        exit /b 1
    )
    echo ✅ Build completed successfully
)

echo.
echo 📦 Checking deployment files...

if exist "dist\index.html" (
    echo ✅ index.html found
) else (
    echo ❌ index.html missing - build failed
    pause
    exit /b 1
)

if exist "dist\assets" (
    echo ✅ Assets directory found
) else (
    echo ❌ Assets directory missing
    pause
    exit /b 1
)

echo.
echo 🌐 Vercel Deployment Options:
echo.
echo Option 1: Web Interface (Recommended)
echo   1. Go to https://vercel.com
echo   2. Sign up/Login
echo   3. Click "New Project"
echo   4. Choose "Deploy from Git Repository" or "Import Third-Party Git Repository"
echo   5. Upload the dist folder directly
echo   6. Set environment variables:
echo      - VITE_API_BASE_URL = https://your-backend.railway.app/api
echo      - VITE_APP_ENV = production
echo.
echo Option 2: CLI Deployment (Requires Vercel account)
echo   1. vercel login
echo   2. vercel --prod
echo   3. Set environment variables via web dashboard
echo.
echo Option 3: Drag & Drop (Easiest)
echo   1. Compress the dist folder
echo   2. Go to https://vercel.com
echo   3. Drag and drop the dist folder
echo.

echo ✅ Deployment files ready in dist/ folder
echo.
echo 📋 Configuration Files Created:
echo   - vercel.json (deployment config)
echo   - public/_redirects (SPA routing)
echo   - dist/ folder (ready to deploy)
echo.
echo 🎯 Next Steps:
echo   1. Choose your deployment method above
echo   2. Set VITE_API_BASE_URL environment variable
echo   3. Test your deployed application
echo.
pause