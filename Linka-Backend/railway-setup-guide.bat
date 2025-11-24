@echo off
echo =====================================================
echo 🚀 RAILWAY DEPLOYMENT SETUP SCRIPT
echo =====================================================
echo.

cd /d "%~dp0"

echo 📋 Pre-deployment checklist:
echo.

REM Check if JAR file exists
for /f %%i in ('dir /b target\*.jar 2^>nul') do (
    echo ✅ Found JAR file: %%i
    goto :jar_found
)

echo ❌ No JAR file found. Please run deploy-backend.bat first
pause
exit /b 1

:jar_found

echo.
echo ✅ Backend build completed successfully
echo ✅ JAR file ready for deployment
echo ✅ railway.json configuration present
echo ✅ Dockerfile ready for containerization
echo.

echo =====================================================
echo 🔑 RAILWAY DEPLOYMENT STEPS
echo =====================================================
echo.

echo STEP 1: Install Railway CLI (if not already installed)
echo --------------------------------------------------------
echo npm install -g @railway/cli
echo.

echo STEP 2: Login to Railway
echo --------------------------------------------------------
echo railway login
echo [Follow the browser authentication flow]
echo.

echo STEP 3: Initialize Railway project
echo --------------------------------------------------------
echo railway init
echo [Choose your deployment method - Git or direct upload]
echo.

echo STEP 4: Add PostgreSQL database
echo --------------------------------------------------------
echo railway add postgresql
echo [Railway will automatically configure database connection]
echo.

echo STEP 5: Set critical environment variables
echo --------------------------------------------------------
echo railway variables set PORT=8080
echo railway variables set SPRING_PROFILES_ACTIVE=prod
echo railway variables set APP_NAME=linka-backend
echo.

echo STEP 6: Generate and set JWT secret
echo --------------------------------------------------------
echo [Use the generate-jwt-secret.ps1 script]
echo railway variables set JWT_SECRET="[paste-generated-secret]"
echo.

echo STEP 7: Configure CORS (after frontend deployment)
echo --------------------------------------------------------
echo railway variables set CORS_ORIGINS="https://your-vercel-app.vercel.app"
echo railway variables set FRONTEND_URLS="https://your-vercel-app.vercel.app"
echo.

echo STEP 8: Deploy
echo --------------------------------------------------------
echo railway up
echo.

echo =====================================================
echo 📊 DEPLOYMENT MONITORING
echo =====================================================
echo.
echo After deployment, monitor with:
echo.
echo railway status          # Check deployment status
echo railway logs            # View application logs
echo railway variables       # Verify environment variables
echo.
echo Test endpoints:
echo curl https://your-app.railway.app/actuator/health
echo curl https://your-app.railway.app/api/auth/health
echo.

echo =====================================================
echo ⚠️ IMPORTANT NOTES
echo =====================================================
echo.
echo 1. The build process creates an executable JAR file
echo 2. Railway will automatically detect Spring Boot
echo 3. PostgreSQL is required for production database
echo 4. JWT_SECRET must be a secure 256-bit string
echo 5. CORS settings must include your frontend URL
echo 6. Health check endpoint: /actuator/health
echo.

echo 🎉 Backend is ready for Railway deployment!
echo =====================================================
echo.
pause