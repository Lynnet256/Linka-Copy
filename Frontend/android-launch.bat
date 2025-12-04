@echo off
echo 🚀 Launching LinkA App for Android Emulators...

:: Get local IP address
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do set LOCAL_IP=%%a
set LOCAL_IP=%LOCAL_IP: =%

set APP_PORT=5176

echo 📱 Local IP Address: %LOCAL_IP%
echo 🌐 App URL for Android Emulator: http://%LOCAL_IP%:%APP_PORT%
echo.
echo 📋 Instructions for Android Emulator:
echo 1. Make sure Android emulator is running
echo 2. Open Chrome browser in emulator
echo 3. Navigate to: http://%LOCAL_IP%:%APP_PORT%
echo 4. Press any key to start dev server...
pause >nul

:: Start the development server with Android optimization
start "LinkA Dev Server" cmd /k "npm run dev"

echo ⏳ Waiting for server to start...
timeout /t 5 /nobreak >nul

echo ✅ Server started! Open Android emulator browser and go to:
echo    http://%LOCAL_IP%:%APP_PORT%
echo.
echo ⚡ You can now access the app from your Android emulator!
echo.
echo Press any key to exit...
pause >nul