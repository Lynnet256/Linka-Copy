@echo off
echo =====================================================
echo 🚀 RAILWAY DEPLOYMENT FIX - IMMEDIATE COMMANDS
echo =====================================================
echo.

cd /d "%~dp0"

echo Current directory: %CD%
echo.

REM Check if we're in the right directory
if not exist "pom.xml" (
    echo ❌ Not in Linka-Backend directory
    echo Please run this from the Linka-Backend folder
    pause
    exit /b 1
)

echo ✅ Found Linka-Backend project
echo.

echo =====================================================
echo 🔧 STEP 1: SET ESSENTIAL ENVIRONMENT VARIABLES
echo =====================================================
echo.
echo Run these commands one by one:
echo.

echo railway variables --set "PORT=8080"
echo railway variables --set "SPRING_PROFILES_ACTIVE=prod"  
echo railway variables --set "APP_NAME=linka-backend"
echo railway variables --set "JWT_SECRET=ypSieWg2nwEaQjH1SmIQl4wKBW33GQfZjZnkqmtUYoo="
echo.

echo =====================================================
echo 🗄️ STEP 2: ADD POSTGRESQL DATABASE
echo =====================================================
echo.
echo railway add postgresql
echo.

echo =====================================================
echo 🚀 STEP 3: REDEPLOY
echo =====================================================
echo.
echo railway up
echo.

echo =====================================================
echo 📊 STEP 4: MONITOR DEPLOYMENT
echo =====================================================
echo.
echo railway status
echo railway logs
echo railway variables
echo.

echo =====================================================
echo ⚡ QUICK FIX COMMAND SEQUENCE
echo =====================================================
echo.
echo Copy and paste these commands:
echo.
echo railway variables --set "PORT=8080"
echo railway variables --set "SPRING_PROFILES_ACTIVE=prod"
echo railway variables --set "APP_NAME=linka-backend"  
echo railway variables --set "JWT_SECRET=ypSieWg2nwEaQjH1SmIQl4wKBW33GQfZjZnkqmtUYoo="
echo railway add postgresql
echo railway up
echo.

echo =====================================================
echo 🎯 SUCCESS INDICATORS
echo =====================================================
echo.
echo ✅ Environment variables set successfully
echo ✅ PostgreSQL database added
echo ✅ Deployment starts without errors
echo ✅ Health check returns: {"status":"UP"}
echo.

echo Press any key to close this window and run the commands above...
pause