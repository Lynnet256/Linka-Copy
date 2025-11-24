# Vercel Deployment Configuration

## Environment Variables Setup

Before deploying to Vercel, you'll need to set up these environment variables:

```
VITE_API_BASE_URL=https://your-backend.railway.app/api
VITE_APP_ENV=production
```

## Deployment Commands

1. **Login to Vercel:**
   ```bash
   vercel login
   ```

2. **Deploy:**
   ```bash
   vercel --prod
   ```

3. **Set Environment Variables:**
   ```bash
   vercel env add VITE_API_BASE_URL production
   # Enter: https://your-backend.railway.app/api
   
   vercel env add VITE_APP_ENV production  
   # Enter: production
   ```

## Alternative: Manual Deployment

1. **Build the app:**
   ```bash
   npm run build
   ```

2. **Deploy via Vercel web interface:**
   - Go to https://vercel.com
   - Drag and drop the `dist` folder
   - Or connect your GitHub repository

## Configuration Files

- **`vercel.json`** - Already configured with proper routing
- **`dist/`** - Ready-to-deploy build output
- **`public/_redirects`** - SPA routing configuration