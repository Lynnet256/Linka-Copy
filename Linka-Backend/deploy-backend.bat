@echo off
echo =====================================================
echo 🚀 LINKA BACKEND DEPLOYMENT SCRIPT - RAILWAY
echo =====================================================
echo.

cd /d "%~dp0"
echo Current directory: %CD%
echo.

REM Check if Maven wrapper exists
if exist "mvnw.cmd" (
    echo ✅ Maven wrapper found
) else (
    echo ❌ Maven wrapper not found
    echo Please ensure you're in the Linka-Backend directory
    pause
    exit /b 1
)

echo.
echo 🔨 Building LinkA Backend application...
echo This will take a few minutes...
echo.

REM Build the application
mvnw.cmd clean package -DskipTests

if %errorlevel% neq 0 (
    echo.
    echo ❌ Build failed! Please check the error messages above.
    pause
    exit /b 1
)

echo.
echo ✅ Build completed successfully!
echo.

REM Check if JAR file was created
for /f %%i in ('dir /b target\*.jar 2^>nul') do (
    echo ✅ JAR file created: %%i
    set JAR_FILE=%%i
)

if not defined JAR_FILE (
    echo ❌ No JAR file found in target directory
    pause
    exit /b 1
)

echo.
echo =====================================================
echo 🚀 RAILWAY DEPLOYMENT SETUP
echo =====================================================
echo.
echo Next steps for Railway deployment:
echo.
echo 1. Install Railway CLI (if not already installed):
echo    npm install -g @railway/cli
echo.
echo 2. Login to Railway:
echo    railway login
echo.
echo 3. Initialize your project:
echo    railway init
echo.
echo 4. Add PostgreSQL database:
echo    railway add postgresql
echo.
echo 5. Set environment variables:
echo    railway variables set PORT=8080
echo    railway variables set SPRING_PROFILES_ACTIVE=prod
echo    railway variables set APP_NAME=linka-backend
echo.
echo 6. Deploy:
echo    railway up
echo.
echo =====================================================
echo ✅ BUILD COMPLETE - Ready for Railway deployment!
echo =====================================================
echo.
pause