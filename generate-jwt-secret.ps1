# PowerShell script to generate secure JWT secret for Railway deployment
# Run this script to generate a secure 256-bit (64 character) JWT secret

function Generate-SecureJWT {
    param()
    $bytes = New-Object byte[] 32
    (New-Object System.Security.Cryptography.RNGCryptoServiceProvider).GetBytes($bytes)
    return [Convert]::ToBase64String($bytes)
}

Write-Host "🔐 Generating secure JWT secret for LinkA Backend..." -ForegroundColor Green
Write-Host ""

$jwtSecret = Generate-SecureJWT

Write-Host "✅ JWT Secret Generated Successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "🔑 Copy this JWT_SECRET and set it in Railway:" -ForegroundColor Yellow
Write-Host ""
Write-Host "railway variables set JWT_SECRET=`"$jwtSecret`"" -ForegroundColor Cyan
Write-Host ""
Write-Host "⚠️  IMPORTANT:" -ForegroundColor Red
Write-Host "   - Store this secret securely" -ForegroundColor White
Write-Host "   - Never commit this to version control" -ForegroundColor White
Write-Host "   - Use this same secret consistently across all environments" -ForegroundColor White
Write-Host ""

# Also generate a shorter version for testing
Write-Host "🔧 For testing (shorter secret):" -ForegroundColor Yellow
$shortSecret = [System.BitConverter]::ToString((1..16 | % {Get-Random -Maximum 256})).Replace("-", "")
Write-Host "TEST_JWT_SECRET=`"$shortSecret`"" -ForegroundColor Gray
Write-Host ""

Write-Host "🚀 Ready to deploy to Railway with secure authentication!" -ForegroundColor Green