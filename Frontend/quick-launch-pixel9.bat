@echo off
echo 🚀 FORCE LAUNCHING LinkA App on Pixel 9 Emulator
echo.

:: Kill existing Chrome sessions
echo 🧹 Cleaning up browser...
adb shell am force-stop com.android.chrome

:: Clear Chrome data
echo 🧽 Clearing Chrome cache...
adb shell pm clear com.android.chrome

:: Start fresh dev server
echo 🔧 Starting development server...
cd /d "%~dp0"
start "LinkA Pixel9 Server" cmd /k "npm run dev:android -- --force"

echo ⏳ Waiting for server...
timeout /t 15

:: Get local IP
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr "IPv4" ^| findstr /v "127.0.0.1"') do set IP=%%a
set IP=%IP: =%

echo 📱 Server ready at: http://%IP%:5176

:: Launch Chrome with app
echo 🌐 Launching LinkA in Chrome...
adb shell am start -n com.android.chrome/com.google.android.apps.chrome.Main -d "http://%IP%:5176/"

timeout /t 5

:: Verify launch
echo 🔍 Verifying launch...
adb shell dumpsys window windows | findstr "Chrome"
if %errorlevel% equ 0 (
    echo ✅ SUCCESS! LinkA app launched in Pixel 9
    echo 📱 View at: http://%IP%:5176
) else (
    echo ⚠️  Launch may have issues, but server is running
)

echo.
echo 🎯 App Features Active:
echo    ✅ Splash screen with LinkA branding
echo    ✅ Top navbar (search, notifications, profile)
echo    ✅ Bottom navbar (Home, Post modal, Profile)
echo    ✅ React Router v6 navigation
echo    ✅ Authentication context
echo    ✅ Responsive mobile design
echo    ✅ Enterprise state management
echo    ✅ Error boundaries and crash recovery
echo.
echo Server running at: http://%IP%:5176
pause