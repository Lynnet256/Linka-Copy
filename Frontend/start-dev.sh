#!/bin/bash

# LinkA Frontend Development Startup Script
# This script starts both the mock API and frontend development server

echo "🚀 Starting LinkA Development Environment..."
echo "=================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if we're in the Frontend directory
if [ ! -f "package.json" ]; then
    echo "❌ Please run this script from the Frontend directory"
    exit 1
fi

# Start the mock API server in the background
echo "📡 Starting Mock API Server on port 3001..."
npm run mock-api &
MOCK_API_PID=$!

# Wait for mock API to start
echo "⏳ Waiting for Mock API to start..."
sleep 3

# Check if mock API is running
if curl -f http://localhost:3001/api/health > /dev/null 2>&1; then
    echo "✅ Mock API Server is running on http://localhost:3001"
else
    echo "❌ Mock API Server failed to start"
    kill $MOCK_API_PID
    exit 1
fi

# Start the frontend development server
echo "🌐 Starting Frontend Development Server on port 5173..."
echo "=================================================="
echo "Frontend will be available at: http://localhost:5173"
echo "Mock API will be available at: http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop both servers"
echo "=================================================="

# Function to cleanup processes on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down servers..."
    kill $MOCK_API_PID 2>/dev/null
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup INT TERM

# Run the frontend dev server
npm run dev

# Wait for frontend to exit, then cleanup
cleanup