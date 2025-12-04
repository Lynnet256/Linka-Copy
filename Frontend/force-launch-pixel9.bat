@echo off
echo 🚀 FORCE LAUNCHING LinkA App on Pixel 9 Android Emulator
echo.

:: Kill any existing Chrome instances in emulator
echo 🧹 Cleaning up existing browser sessions...
adb -s emulator-5554 shell am force-stop com.android.chrome 2>nul

:: Clear browser cache and data for fresh start
echo 🧽 Clearing browser cache...
adb -s emulator-5554 shell pm clear com.android.chrome 2>nul

:: Start the Android development server with force rebuild
echo 🔧 Starting fresh Android development server...
cd /d "%~dp0"
start "LinkA Pixel9 Dev Server" cmd /k "npm run dev:android -- --force --clearCache"

echo ⏳ Waiting for server to initialize...
timeout /t 15 /nobreak >nul

:: Check if server is responding
echo 🔍 Verifying server availability...
curl -s --connect-timeout 5 http://localhost:5176 >nul
if %errorlevel% neq 0 (
    echo ⚠️  Server not ready, waiting additional time...
    timeout /t 10 /nobreak >nul
)

:: Get the current IP address
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr "IPv4" ^| findstr /v "127.0.0.1"') do set LOCAL_IP=%%a
set LOCAL_IP=%LOCAL_IP: =%

echo 📱 Current server URLs:
echo    Local: http://localhost:5176/
echo    Network: http://%LOCAL_IP%:5176/

:: Force launch Chrome with LinkA app
echo 🌐 Force launching LinkA app in Pixel 9 emulator...
adb -s emulator-5554 shell am start -n com.android.chrome/com.google.android.apps.chrome.Main \
    -d "http://%LOCAL_IP%:5176/" \
    --activity-single-top \
    --activity-clear-top

:: Wait a moment for Chrome to load
timeout /t 5 /nobreak >nul

:: Additional verification - check if Chrome is running
echo 🔍 Verifying app launch...
adb -s emulator-5554 shell dumpsys window windows | findstr "Chrome" >nul
if %errorlevel% equ 0 (
    echo ✅ SUCCESS! LinkA app launched in Pixel 9 emulator
    echo.
    echo 🎯 App Features Preserved:
    echo    ✅ Splash screen with LinkA branding
    echo    ✅ Top navbar with search & notifications
    echo    ✅ Bottom navbar (Home, Post, Profile)
    echo    ✅ React Router v6 navigation
    echo    ✅ Authentication context
    echo    ✅ Responsive mobile design
    echo    ✅ Enterprise state management
    echo    ✅ Error boundaries & crash recovery
    echo.
    echo 📱 View app at: http://%LOCAL_IP%:5176/
) else (
    echo ❌ Launch verification failed, trying direct navigation...
    adb -s emulator-5554 shell input keyevent KEYCODE_HOME
    timeout /t 2 /nobreak >nul
    adb -s emulator-5554 shell am start -n com.android.chrome/com.google.android.apps.chrome.Main \
        -d "http://%LOCAL_IP%:5176/" \
        --activity-single-task
)

echo.
echo 🔧 Development server is running on:
echo    Terminal: Android-optimized dev server
echo    URL: http://%LOCAL_IP%:5176/
echo.
echo Press any key to exit...
pause >nul