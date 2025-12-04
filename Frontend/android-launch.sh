#!/bin/bash

# Android Emulator Launch Script for LinkA React App
echo "🚀 Launching LinkA App for Android Emulators..."

# Get local IP address
LOCAL_IP=$(hostname -I | awk '{print $1}')
APP_PORT=5176

echo "📱 Local IP Address: $LOCAL_IP"
echo "🌐 App URL for Android Emulator: http://$LOCAL_IP:$APP_PORT"
echo ""
echo "📋 Instructions for Android Emulator:"
echo "1. Make sure Android emulator is running"
echo "2. Open Chrome browser in emulator"
echo "3. Navigate to: http://$LOCAL_IP:$APP_PORT"
echo "4. Press Enter to start dev server..."
echo ""

# Start the development server with Android optimization
npm run dev &

echo "⏳ Waiting for server to start..."
sleep 5

echo "✅ Server started! Open Android emulator browser and go to:"
echo "   http://$LOCAL_IP:$APP_PORT"
echo ""
echo "Press Ctrl+C to stop the server"

# Keep script running
wait