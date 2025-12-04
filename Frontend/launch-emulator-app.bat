@echo off
echo 🚀 Launching LinkA App Directly in Android Emulator...
echo.

:: Check if Android emulator is running
echo 📱 Checking for Android emulators...
adb devices

echo.
echo 🌐 Starting Android-optimized development server...
start "LinkA Android Dev Server" cmd /k "npm run dev:android -- --force"

echo ⏳ Waiting for server to start...
timeout /t 10 /nobreak >nul

echo.
echo 🔍 Detecting Android emulators...
for /f "tokens=1" %%i in ('adb devices ^| findstr "emulator"') do set EMULATOR_ID=%%i

if defined EMULATOR_ID (
    echo ✅ Found emulator: %EMULATOR_ID%
    echo.
    echo 🌐 App URLs for Android Emulator:
    echo    Local: http://localhost:5177/
    echo    Network: http://172.24.63.167:5177/
    echo.
    echo 📱 Launching Chrome in emulator and loading LinkA app...
    adb -s %EMULATOR_ID% shell am start -n com.android.chrome/com.google.android.apps.chrome.Main -d "http://172.24.63.167:5177/"
    
    echo.
    echo ✅ LinkA app launched successfully in Android emulator!
    echo    The app should now be visible in your emulator screen.
    echo.
    echo 🎯 Available URLs:
    echo    Web Browser: http://localhost:5174/
    echo    Android Emulator: http://172.24.63.167:5177/
) else (
    echo ❌ No Android emulators found.
    echo    Please start an Android emulator and try again.
    echo.
    echo 🌐 Server is still running at:
    echo    http://localhost:5174/ (Web)
    echo    http://172.24.63.167:5177/ (Android)
)

echo.
echo 🔧 Development servers are now running:
echo    Terminal 3: Web version on port 5174
echo    Terminal 4: Android version on port 5177
echo.
echo Press any key to exit...
pause >nul