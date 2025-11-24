# LinkA Railway Quick Deploy Guide

## Quick Start Commands

### Backend Deployment
```bash
cd Linka-Backend

# Login and initialize
railway login
railway init
railway add postgresql
railway add redis

# Set critical environment variables
railway variables set PORT=8080
railway variables set SPRING_PROFILES_ACTIVE=prod
railway variables set APP_NAME=linka-backend

# Deploy
railway up
```

### Frontend Deployment
```bash
cd Linka-Frontend-New

# Initialize
railway init

# Set environment variables (replace with your backend URL)
railway variables set PORT=3000
railway variables set VITE_API_BASE_URL=https://your-backend.railway.app/api

# Deploy
railway up
```

## Critical Environment Variables

### Backend (Required)
```
PORT=8080
SPRING_PROFILES_ACTIVE=prod
JWT_SECRET=<generate-using-powershell-script>
CORS_ORIGINS=https://your-frontend.railway.app
```

### Frontend (Required)
```
PORT=3000
VITE_API_BASE_URL=https://your-backend.railway.app/api
```

## PowerShell Script for JWT Secret Generation
```powershell
function Generate-SecureSecret {
    param([int]$Length = 64)
    $bytes = New-Object byte[] $Length
    (New-Object System.Security.Cryptography.RNGCryptoServiceProvider).GetBytes($bytes)
    return [Convert]::ToBase64String($bytes)
}
$jwtSecret = Generate-Secret -Length 64
Write-Host "JWT_SECRET=$jwtSecret" -ForegroundColor Green
```

## Health Check URLs
- Backend: `https://your-backend.railway.app/actuator/health`
- Frontend: `https://your-frontend.railway.app`

## Troubleshooting Commands
```bash
# Check status
railway status

# View logs
railway logs

# Check environment variables
railway variables

# Restart service
railway restart
```

## Integration Test
1. Deploy backend first
2. Update frontend VITE_API_BASE_URL with backend URL
3. Deploy frontend
4. Test registration: `curl -X POST https://your-backend.railway.app/api/auth/register -H "Content-Type: application/json" -d '{"firstName":"Test","lastName":"User","email":"test@example.com","password":"testpass123","phoneNumber":"+256700000000","location":"Kampala"}'`

## Registration Fix Note
The 400 Bad Request registration error has been fixed by:
- ✅ Updating `authService.ts` field mapping (phoneNumber, location fallback)
- ✅ Fixing `AuthService.java` validation logic
- ✅ Backend now accepts form data with country field as location
- ✅ Frontend form sends: firstName, lastName, email, password, phoneNumber, userType, country

## Files Created/Modified
- `LINKA_RAILWAY_DEPLOYMENT_GUIDE.md` - Comprehensive guide
- `RAILWAY_QUICK_DEPLOY.md` - Quick reference guide
- `AUTH_REGISTRATION_FIXES_SUMMARY.md` - Detailed fix documentation
- `Linka-Frontend-New/railway.json` - Frontend Railway config
- `Linka-Frontend-New/src/services/authService.ts` - Fixed registration mapping
- `Linka-Backend/src/main/java/com/linka/backend/service/AuthService.java` - Fixed validation bugs