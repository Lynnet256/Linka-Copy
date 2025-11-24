# PowerShell Configuration Script
# This script ensures PowerShell is configured as the default terminal

Write-Host "Configuring PowerShell as default terminal..." -ForegroundColor Green

# Set PowerShell execution policy if needed
try {
    Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force
    Write-Host "Execution policy set successfully" -ForegroundColor Green
} catch {
    Write-Host "Execution policy already configured or cannot be set" -ForegroundColor Yellow
}

# Create PowerShell profile directory if it doesn't exist
$profileDir = Split-Path $PROFILE -Parent
if (-not (Test-Path $profileDir)) {
    New-Item -ItemType Directory -Path $profileDir -Force
    Write-Host "Created PowerShell profile directory: $profileDir" -ForegroundColor Green
}

# Create PowerShell profile if it doesn't exist
if (-not (Test-Path $PROFILE)) {
    New-Item -ItemType File -Path $PROFILE -Force
    Write-Host "Created PowerShell profile: $PROFILE" -ForegroundColor Green
}

# Add useful aliases and functions to profile
$profileContent = @"

# PowerShell Profile Configuration
# ======================================

# Set useful aliases
Set-Alias ll Get-ChildItem
Set-Alias la Get-ChildItem -Force
Set-Alias .. Set-Location ..

# Set prompt to show current directory
function prompt {
    `$PWD.Path.Split('\')[-1] + '> '
}

# Quick navigation functions
function .. { Set-Location .. }
function ... { Set-Location ..\.. }
function .... { Set-Location ..\..\.. }

# VSCode integration
function code { 
    if (`$args.Length -eq 0) {
        code .
    } else {
        & code `$args
    }
}

# Git shortcuts
function gs { git status }
function ga { git add }
function gc { git commit -m }
function gp { git push }
function gl { git pull }

# Enhanced Get-ChildItem with colors
function Get-ChildItem-Enhanced {
    param(
        [string]`$Path = ".",
        [switch]`$Force
    )
    
    Get-ChildItem -Path `$Path -Force:`$Force | Format-Table -AutoSize
}

# Clear screen and show current directory
function clc {
    Clear-Host
    Get-Location
    Get-ChildItem -Force | Format-Table -AutoSize
}

Write-Host "PowerShell profile loaded successfully!" -ForegroundColor Green
"@

try {
    Add-Content -Path $PROFILE -Value $profileContent -Encoding UTF8
    Write-Host "PowerShell profile configured with useful aliases and functions" -ForegroundColor Green
} catch {
    Write-Host "Could not write to profile: $($_)" -ForegroundColor Red
}

# Display current PowerShell version and profile location
Write-Host "`n=== PowerShell Configuration Summary ===" -ForegroundColor Cyan
Write-Host "PowerShell Version: $($PSVersionTable.PSVersion)" -ForegroundColor White
Write-Host "Profile Location: $PROFILE" -ForegroundColor White
Write-Host "Execution Policy: $(Get-ExecutionPolicy)" -ForegroundColor White
Write-Host "Profile Directory: $profileDir" -ForegroundColor White

Write-Host "`nTo reload your profile, run: . `$PROFILE" -ForegroundColor Yellow
Write-Host "Or restart PowerShell to apply changes." -ForegroundColor Yellow