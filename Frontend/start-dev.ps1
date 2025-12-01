# LinkA Frontend Development Startup Script (PowerShell)
# This script starts both the mock API and frontend development server

Write-Host "🚀 Starting LinkA Development Environment..." -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Yellow

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js is installed: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    exit 1
}

# Check if we're in the Frontend directory
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Please run this script from the Frontend directory" -ForegroundColor Red
    exit 1
}

# Function to cleanup processes on exit
function Cleanup {
    Write-Host ""
    Write-Host "🛑 Shutting down servers..." -ForegroundColor Yellow
    if ($mockApiProcess -and !$mockApiProcess.HasExited) {
        $mockApiProcess.CloseMainWindow()
        Start-Sleep -Seconds 2
        if (!$mockApiProcess.HasExited) {
            $mockApiProcess.Kill()
        }
    }
    exit 0
}

# Set trap to cleanup on script exit
trap { Cleanup }

# Start the mock API server in the background
Write-Host "📡 Starting Mock API Server on port 3001..." -ForegroundColor Cyan
$mockApiProcess = Start-Process -FilePath "npm" -ArgumentList "run", "mock-api" -WindowStyle Hidden -PassThru

# Wait for mock API to start
Write-Host "⏳ Waiting for Mock API to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Check if mock API is running
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/api/health" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Mock API Server is running on http://localhost:3001" -ForegroundColor Green
    } else {
        throw "Unexpected status code"
    }
} catch {
    Write-Host "❌ Mock API Server failed to start" -ForegroundColor Red
    Cleanup
}

# Start the frontend development server
Write-Host "🌐 Starting Frontend Development Server on port 5173..." -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Yellow
Write-Host "Frontend will be available at: http://localhost:5173" -ForegroundColor Green
Write-Host "Mock API will be available at: http://localhost:3001" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to stop both servers" -ForegroundColor Yellow
Write-Host "==================================================" -ForegroundColor Yellow

# Run the frontend dev server
npm run dev