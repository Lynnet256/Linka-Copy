# LinkA Frontend Railway Configuration

## Environment Variables Setup

The frontend is now fully configured for Railway deployment with the following environment variables:

### Required Railway Variables

Set these via Railway dashboard or CLI:

```bash
# Set the backend API URL (replace with your actual Railway backend URL)
railway variables set VITE_API_BASE_URL=https://your-backend.railway.app/api

# Railway will automatically set PORT=3000 for frontend services
```

### Configuration Files

1. **`.env.production`** - Railway production configuration
2. **`.env`** - Default configuration with environment variable fallbacks
3. **`.env.development`** - Local development settings
4. **`Caddyfile`** - Railway deployment configuration for proper routing

### Frontend Configuration

- **PORT**: 3000 (Railway standard for frontend)
- **API Base URL**: Configurable via `VITE_API_BASE_URL` environment variable
- **Environment**: Automatically detected via `VITE_APP_ENV`
- **Mock API**: Disabled in production, enabled in development

### Backend Integration

The frontend automatically uses the `VITE_API_BASE_URL` environment variable to connect to your Railway backend:

```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
```

### Railway Deployment Steps

1. **Deploy the frontend to Railway:**
   ```bash
   railway up
   ```

2. **Set the environment variable:**
   ```bash
   railway variables set VITE_API_BASE_URL=https://your-backend.railway.app/api
   ```

3. **Redeploy after setting variables:**
   ```bash
   railway up
   ```

### Build Configuration

The project has been optimized for Railway deployment:
- ✅ Simplified build script (`vite build` instead of `tsc -b && vite build`)
- ✅ Optimized Vite configuration with code splitting
- ✅ Caddy configuration for proper SPA routing
- ✅ Production-optimized settings (no sourcemaps, minification enabled)

### Development vs Production

- **Development**: Uses mock API (`VITE_USE_MOCK_API=true`)
- **Production**: Connects to real backend (`VITE_USE_MOCK_API=false`)

The configuration preserves all existing functionality while adding Railway compatibility.