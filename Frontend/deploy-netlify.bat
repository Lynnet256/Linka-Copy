@echo off
echo =====================================================
echo 🚀 NETLIFY DEPLOYMENT - LINKA FRONTEND
echo =====================================================
echo.

cd /d "%~dp0"
echo Current directory: %CD%
echo.

REM Check if we're in Frontend directory
if not exist "package.json" (
    echo ❌ Not in Frontend directory
    echo Please run this from the Frontend folder
    pause
    exit /b 1
)

echo ✅ Found Frontend project
echo.

echo =====================================================
echo 📦 CHECKING BUILD STATUS
echo =====================================================
echo.

REM Check if dist directory exists
if exist "dist" (
    echo ✅ Build found: dist/ directory exists
) else (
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
echo =====================================================
echo 🌐 NETLIFY DEPLOYMENT OPTIONS
echo =====================================================
echo.
echo Option 1: Drag & Drop (Easiest)
echo --------------------------------------------------------
echo 1. Go to https://netlify.com
echo 2. Sign up/Login (free account)
echo 3. Drag the dist/ folder to the deploy area
echo 4. Your app will be live instantly!
echo.

echo Option 2: Manual Upload
echo --------------------------------------------------------
echo 1. Go to https://netlify.com
echo 2. Click "Add new site" ^> "Deploy manually"
echo 3. Upload the dist/ folder
echo 4. Configure environment variables
echo.

echo Option 3: Netlify CLI (Advanced)
echo --------------------------------------------------------
echo # Install Netlify CLI (if not installed)
echo npm install -g netlify-cli
echo.
echo # Login and deploy
echo netlify login
echo netlify deploy --prod --dir=dist
echo.

echo =====================================================
echo ⚙️ ENVIRONMENT VARIABLES (Set in Netlify Dashboard)
echo =====================================================
echo.
echo After deployment, set these in Netlify dashboard:
echo.
echo VITE_API_BASE_URL=https://your-backend.railway.app/api
echo VITE_APP_ENV=production
echo.

echo =====================================================
echo 📋 CONFIGURATION FILES VERIFIED
echo =====================================================
echo.

if exist "netlify.toml" (
    echo ✅ netlify.toml - Netlify configuration
) else (
    echo ❌ netlify.toml missing
)

if exist "public\_redirects" (
    echo ✅ public\_redirects - SPA routing
) else (
    echo ❌ public\_redirects missing
)

if exist "dist\index.html" (
    echo ✅ dist\index.html - Built application
) else (
    echo ❌ dist\index.html missing
)

echo.
echo =====================================================
echo 🎯 NEXT STEPS
echo =====================================================
echo.
echo 1. Choose your deployment method above
echo 2. Visit https://netlify.com
echo 3. Deploy your app using the dist/ folder
echo 4. Set environment variables in Netlify dashboard
echo 5. Test your deployed application
echo.

echo =====================================================
echo 🎉 SUCCESS INDICATORS
echo =====================================================
echo.
echo ✅ App loads without errors
echo ✅ Navigation between pages works
echo ✅ API calls connect to backend
echo ✅ All styling and components render correctly
echo ✅ Responsive design works on mobile
echo.

pause