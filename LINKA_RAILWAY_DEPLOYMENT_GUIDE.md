# LinkA Full Stack Deployment Guide on Railway

## Overview
This comprehensive guide covers deploying the complete LinkA application stack (both frontend and backend) on Railway, Uganda's leading marketplace platform.

## Prerequisites
- Railway account (sign up at [railway.app](https://railway.app))
- GitHub repository with your LinkA codebase
- Railway CLI installed: `npm install -g @railway/cli`
- Basic understanding of environment variables and deployment processes

## Architecture Overview

The LinkA application consists of:
- **Frontend**: React + TypeScript + Vite (served as static files)
- **Backend**: Spring Boot + PostgreSQL + Redis
- **Services**: PostgreSQL database, Redis cache, Mail service

## Part 1: Backend Deployment on Railway

### Step 1: Backend Repository Setup
```bash
# Clone if not already done
git clone <your-linka-repository>
cd Linka-Backend

# Login to Railway
railway login

# Initialize Railway project for backend
railway init

# Deploy backend
railway up
```

### Step 2: Backend Environment Variables
Configure these variables in Railway dashboard:

#### Core Application Variables
```bash
PORT=8080
SPRING_PROFILES_ACTIVE=prod
APP_NAME=linka-backend
```

#### Database Configuration (PostgreSQL)
```bash
# Railway PostgreSQL service will provide these automatically
DB_URL=jdbc:postgresql://<host>:<port>/<database>
DB_USERNAME=<username>
DB_PASSWORD=<password>
DB_DRIVER=org.postgresql.Driver
DB_DIALECT=org.hibernate.dialect.PostgreSQLDialect
```

#### JWT Security
```bash
# Generate a strong JWT secret (see PowerShell script below)
JWT_SECRET=<generate-strong-secret-using-powershell-script>
JWT_EXPIRATION=86400000
```

#### Redis Configuration
```bash
# Railway Redis service will provide these automatically  
REDIS_HOST=<host>
REDIS_PORT=6379
REDIS_PASSWORD=<password>
REDIS_DATABASE=0
```

#### Email Service Configuration
```bash
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USERNAME=apikey
SMTP_PASSWORD=<your-sendgrid-api-key>
EMAIL_FROM=noreply@linka.com
EMAIL_ENABLED=true
```

#### CORS and Frontend Configuration
```bash
# Update with your Railway frontend domain
CORS_ORIGINS=https://your-frontend.railway.app,http://localhost:5173
FRONTEND_URLS=https://your-frontend.railway.app
```

#### Logging and Monitoring
```bash
LOG_LEVEL=WARN
LOG_FILE_PATH=/var/log/linka/application.log
HEALTH_CHECK_ENABLED=true
PROMETHEUS_ENABLED=true
```

#### Generate JWT Secret PowerShell Script
```powershell
# Run this script to generate a secure JWT secret
function Generate-SecureSecret {
    param(
        [int]$Length = 64
    )
    $bytes = New-Object byte[] $Length
    (New-Object System.Security.Cryptography.RNGCryptoServiceProvider).GetBytes($bytes)
    return [Convert]::ToBase64String($bytes)
}

$jwtSecret = Generate-Secret -Length 64
Write-Host "JWT_SECRET=$jwtSecret" -ForegroundColor Green
```

### Step 3: Add Database and Redis Services
```bash
# Add PostgreSQL service
railway add postgresql

# Add Redis service  
railway add redis

# View all service variables
railway variables
```

### Step 4: Build and Deploy Backend
```bash
# Build the application
./mvnw clean package -DskipTests

# Deploy to Railway
railway up

# Check deployment status
railway status

# View logs
railway logs
```

### Step 5: Verify Backend Health
```bash
# Check health endpoint
curl https://your-backend.railway.app/actuator/health
```

## Part 2: Frontend Deployment on Railway

### Step 1: Frontend Repository Setup
```bash
# Navigate to frontend directory
cd Linka-Frontend-New

# Initialize Railway project for frontend
railway init

# Create railway.json for frontend configuration
```

### Step 2: Frontend Railway Configuration
Create `railway.json` in the Linka-Frontend-New directory:

```json
{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "npm run preview",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  },
  "environments": {
    "production": {
      "variables": {
        "PORT": "3000"
      }
    }
  }
}
```

### Step 3: Frontend Environment Variables
Configure these in Railway dashboard:

#### Frontend Configuration
```bash
PORT=3000
VITE_API_BASE_URL=https://your-backend.railway.app/api
VITE_APP_ENVIRONMENT=production
```

#### Optional: Analytics and Monitoring
```bash
VITE_GOOGLE_ANALYTICS_ID=<your-ga-id>
VITE_SENTRY_DSN=<your-sentry-dsn>
VITE_HOTJAR_ID=<your-hotjar-id>
```

### Step 4: Update Vite Configuration for Production
Modify `vite.config.ts` for production:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_BASE_URL || 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: mode === 'development',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu']
        }
      }
    }
  },
  preview: {
    port: 4173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_BASE_URL || 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  define: {
    // Ensure process.env is available in Vite
    'process.env': process.env
  }
}))
```

### Step 5: Update API Configuration
Update `src/services/api.ts` to use environment variables:

```typescript
// Environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000;
```

### Step 6: Deploy Frontend
```bash
# Build the application
npm run build

# Deploy to Railway
railway up

# Check deployment status
railway status

# View logs
railway logs
```

## Part 3: Integration and Configuration

### Backend CORS Configuration
Update your backend CORS settings to allow your frontend domain:

```yaml
# In application-prod.yaml
cors:
  allowed-origins:
    - https://your-frontend.railway.app
    - http://localhost:5173
  allowed-methods: GET,POST,PUT,DELETE,OPTIONS
  allowed-headers: '*'
  allow-credentials: true
```

### Frontend Environment Variable Updates
Update your frontend's API configuration to use the deployed backend URL:

```bash
# In Railway dashboard, set frontend environment variable
VITE_API_BASE_URL=https://your-backend.railway.app/api
```

### Database Migration (if needed)
If you have database migrations:

```bash
# Run migrations on Railway PostgreSQL
railway run ./mvnw spring-boot:run -Dspring-boot.run.profiles=prod -Dspring.datasource.url=$DB_URL -Dspring.datasource.username=$DB_USERNAME -Dspring.datasource.password=$DB_PASSWORD
```

## Part 4: Domain and SSL Setup

### Custom Domain Setup (Optional)
1. **Backend Domain**: 
   - In Railway dashboard → Backend service → Settings → Domains
   - Add custom domain: `api.linka.com`
   - Configure DNS CNAME record

2. **Frontend Domain**:
   - In Railway dashboard → Frontend service → Settings → Domains  
   - Add custom domain: `linka.com`
   - Configure DNS CNAME record

### SSL Certificate
- Railway automatically provides SSL certificates for all services
- Custom domains automatically get free SSL certificates from Let's Encrypt

## Part 5: Monitoring and Maintenance

### Health Checks
- **Backend**: `https://your-backend.railway.app/actuator/health`
- **Frontend**: `https://your-frontend.railway.app` (returns 200 for running service)

### Monitoring Commands
```bash
# Check service status
railway status

# View logs
railway logs

# View environment variables
railway variables

# Connect to database (if needed)
railway connect postgresql
```

### Performance Monitoring
Enable monitoring services:

```bash
# Backend monitoring
railway variables set PROMETHEUS_ENABLED=true
railway variables set METRICS_ENABLED=true

# Frontend monitoring (optional)
railway variables set VITE_SENTRY_DSN=<your-sentry-dsn>
```

## Part 6: Production Optimization

### Backend Optimizations
- JVM tuning already configured in Dockerfile
- HikariCP connection pooling optimized
- Redis caching for sessions and data
- Rate limiting enabled
- Production logging levels

### Frontend Optimizations
- Code splitting configured in Vite
- Lazy loading for routes
- Image optimization
- Service worker for offline support (optional)
- CDN-ready static assets

### Security Hardening
```yaml
# Backend security headers (already configured)
security:
  headers:
    - X-Content-Type-Options: nosniff
    - X-Frame-Options: DENY
    - X-XSS-Protection: 1; mode=block
    - Strict-Transport-Security: max-age=31536000; includeSubDomains
```

## Part 7: Deployment Checklist

### Pre-Deployment
- [ ] Both repositories are clean and committed to GitHub
- [ ] All environment variables are documented
- [ ] Database migrations are tested
- [ ] JWT secrets are generated securely
- [ ] Email service credentials are ready

### Backend Deployment
- [ ] Railway backend project initialized
- [ ] PostgreSQL service added
- [ ] Redis service added
- [ ] Environment variables configured
- [ ] Health check endpoint returns 200
- [ ] CORS configured for frontend domain

### Frontend Deployment
- [ ] Railway frontend project initialized
- [ ] railway.json configuration created
- [ ] Vite config updated for production
- [ ] Environment variables set
- [ ] Build succeeds without errors
- [ ] API endpoints point to correct backend URL

### Integration Testing
- [ ] Frontend can reach backend API
- [ ] User registration works
- [ ] User login works
- [ ] Protected routes require authentication
- [ ] File uploads work
- [ ] Email notifications sent

## Part 8: Troubleshooting

### Common Issues and Solutions

#### Backend Issues
```bash
# Build fails
railway deploy --detach

# Database connection fails
railway variables  # Check DB_URL format

# JWT secret issues
railway variables set JWT_SECRET=<new-secret>

# CORS errors
railway variables set CORS_ORIGINS=https://your-frontend.railway.app
```

#### Frontend Issues
```bash
# Build fails
npm run build  # Test locally first

# API calls fail
railway variables  # Check VITE_API_BASE_URL

# Environment variables not loaded
railway variables set VITE_API_BASE_URL=https://your-backend.railway.app

# Static assets not loading
railway logs  # Check for build errors
```

#### Database Issues
```bash
# Connect to database
railway connect postgresql

# Run migrations
railway run ./mvnw flyway:migrate

# Check database health
railway run ./mvnw spring-boot:run -Dspring.profiles.active=prod -Dspring.datasource.url=$DB_URL -Dspring.datasource.username=$DB_USERNAME -Dspring.datasource.password=$DB_PASSWORD
```

## Part 9: Scaling and Performance

### Auto-scaling Configuration
Railway automatically handles scaling, but you can optimize:

```json
// Backend scaling hints
{
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "./mvnw clean package -DskipTests"
  },
  "deploy": {
    "startCommand": "java -Xms256m -Xmx1g -jar target/*.jar --spring.profiles.active=prod"
  }
}
```

### Performance Tips
1. **Backend**:
   - Enable Redis caching
   - Optimize database queries
   - Use connection pooling
   - Enable gzip compression

2. **Frontend**:
   - Enable code splitting
   - Optimize images
   - Use CDN for static assets
   - Enable service worker caching

## Part 10: Backup and Recovery

### Database Backup
```bash
# Automated daily backups (configure in Railway)
railway variables set BACKUP_ENABLED=true
railway variables set BACKUP_SCHEDULE=0 2 * * *
```

### Disaster Recovery
1. **Database Recovery**:
   ```bash
   # Restore from backup
   railway run psql -h $POSTGRES_HOST -U $POSTGRES_USER -d $POSTGRES_DB < backup.sql
   ```

2. **Code Recovery**:
   - GitHub repository serves as code backup
   - Railway provides deployment history
   - Environment variables stored in Railway dashboard

## Next Steps

After successful deployment:

1. **Set up Custom Domain** (Optional)
   - Purchase domain (e.g., linka.com)
   - Configure DNS records
   - Enable SSL certificates

2. **Configure Monitoring**
   - Set up alerts in Railway
   - Configure external monitoring (DataDog, New Relic)
   - Set up error tracking (Sentry)

3. **Performance Testing**
   - Load test the application
   - Optimize based on results
   - Scale resources as needed

4. **Production Monitoring**
   - Set up health checks
   - Configure logging aggregation
   - Monitor error rates and performance

## Support Resources

- **Railway Documentation**: [docs.railway.app](https://docs.railway.app)
- **Railway Discord**: [discord.gg/railway](https://discord.gg/railway)
- **Spring Boot on Railway**: [docs.railway.app/reference/build-deploys#java](https://docs.railway.app/reference/build-deploys#java)
- **Vite Deployment Guide**: [vitejs.dev/guide/static-deploy.html](https://vitejs.dev/guide/static-deploy.html)

---

**Note**: This guide provides a complete production-ready deployment setup. Always test changes in a staging environment before deploying to production.

For additional support or questions, refer to the respective service documentation or contact the development team.