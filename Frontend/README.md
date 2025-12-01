# Linka-Frontend-New

A modern, responsive React frontend application for the Linka marketplace platform. This is a restored and complete version of the Linka frontend application with comprehensive B2B business functionality and enterprise-grade features.

## Features

- **Modern React Application** built with TypeScript and Vite
- **Responsive Design** using Tailwind CSS
- **Component-Based Architecture** with reusable UI components
- **State Management** using React Context API
- **Routing** with React Router
- **Authentication System** with JWT token support
- **Mobile Money Integration** for payments
- **Image Upload** capabilities
- **Category Management** for listings
- **Search & Filter** functionality
- **Enterprise Business Portal** with unified B2B functionality
- **Media Error Handling** with AbortError recovery
- **Multiple Deployment Options** (Railway, Vercel, Netlify)

## Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **UI Components**: Custom components with modern design
- **State Management**: React Context API
- **HTTP Client**: Axios for API requests
- **Date Handling**: date-fns
- **Form Handling**: React forms with validation

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── layout/         # Layout components (Header, Footer, etc.)
│   └── ui/             # UI components (Button, Card, Input, etc.)
├── pages/              # Page components
├── services/           # API services
├── contexts/           # React contexts
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
├── types/              # TypeScript type definitions
├── utils/              # Helper functions
│   └── mediaErrorHandler.ts  # Media error handling utilities
└── assets/             # Static assets
```

## Business Portal Features

### Consolidated Enterprise Portal

The LinkA Business Portal has been consolidated into a single, enterprise-standard solution that seamlessly handles both new business registrations and existing partner management.

#### Core Functionality

1. **Business Registration System**
   - Complete business information capture
   - Business type categorization (Cargo Transport, Wholesale Store, E-commerce Platform, etc.)
   - Contact details and verification
   - Integration preferences configuration
   - Success flow with confirmation
   - Automatic transition to dashboard after registration

2. **Partner Dashboard Overview**
   - Real-time API usage statistics
   - Partner status and subscription tier display
   - Business information summary
   - Quick access to management tools
   - Professional enterprise layout

3. **API Keys Management**
   - Create new API keys with full configuration
   - Environment-specific management (Development/Production)
   - Rate limiting and daily request limits
   - Key status monitoring and controls
   - Success modal with copy-to-clipboard functionality
   - Usage viewing and editing capabilities
   - Secure key display and management

4. **Webhook Configuration**
   - Create new webhooks with event selection
   - Multiple event type support (9 event types)
   - Endpoint URL management and validation
   - Retry attempts and timeout configuration
   - Success rate monitoring with visual indicators
   - Test webhook functionality
   - Delivery statistics tracking

#### Enhanced User Experience

- **Intelligent State Detection**: Automatically detects if user is registered or new
- **Seamless Navigation**: Single entry point for all business functionality
- **Progressive Disclosure**: Show appropriate interface based on user status
- **Professional Design**: Enterprise-grade UI with consistent branding
- **Error Handling**: Comprehensive error management with user-friendly messages
- **Toast Notifications**: Success/error feedback
- **Loading States**: Comprehensive loading indicators
- **Form Validation**: Real-time form validation

### Business Portal Access

#### Navigation Points
- **Main Navigation**: "Business" link → Business Portal
- **User Dropdown**: "Partner Dashboard" link (for authenticated users)
- **Direct URLs**: 
  - `/app/business` - Main business portal
  - `/app/partners/dashboard` - Partner dashboard
  - `/app/partner/register` - Partner registration
  - `/app/partners/api-keys` - API key management
  - `/app/partners/webhooks` - Webhook management

#### B2B Features Available

1. **Partner Registration**
   - Business type selection with 15+ business types
   - Contact information and business details
   - Integration preferences configuration
   - Requested API scopes

2. **Partner Dashboard**
   - Business profile overview
   - API usage statistics
   - Partner status and tier information
   - Quick access to API keys and webhooks

3. **API Key Management**
   - Create development and production API keys
   - Configure rate limits and daily quotas
   - Monitor API key usage
   - Secure key display and management

4. **Webhook Configuration**
   - Real-time event notifications
   - Custom webhook endpoints
   - Event type selection
   - Delivery monitoring and testing

### B2B Implementation Details

The B2B implementation includes:
- **Complete TypeScript interfaces** for all B2B entities
- **API methods** for partner management, API key management, webhook management
- **Utility functions** for displaying business types and status information
- **Error handling** and response type safety
- **Mock API support** for development

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Linka-Frontend-New
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env.local
```

4. Configure environment variables in `.env.local`:
```env
VITE_API_URL=your_api_url
VITE_APP_NAME=Linka
VITE_API_BASE_URL=https://your-backend.railway.app/api
VITE_APP_ENV=development
VITE_USE_MOCK_API=true
```

### Development

#### Option 1: Using Startup Scripts (Recommended)

**For Windows PowerShell:**
```powershell
cd Frontend
.\start-dev.ps1
```

**For Linux/Mac:**
```bash
cd Frontend
chmod +x start-dev.sh
./start-dev.sh
```

#### Option 2: Manual Setup

**Step 1: Start the Mock API**
```bash
cd Frontend
npm run mock-api
```

**Step 2: In a new terminal, start the Frontend**
```bash
cd Frontend
npm run dev
```

#### Option 3: Using npm scripts
```bash
cd Frontend
npm run dev:full
```

The application will be available at `http://localhost:5173`

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking
- `npm run mock-api` - Start mock API server
- `npm run dev:full` - Start both frontend and mock API

### Access Points

- **Frontend Application**: http://localhost:5173
- **Mock API**: http://localhost:3001
- **API Health Check**: http://localhost:3001/api/health

## Available Mock API Endpoints

- `GET /api/categories/active` - Get all active categories
- `GET /api/categories/popular?limit=8` - Get popular categories
- `GET /api/categories/featured` - Get featured categories
- `GET /api/listings/featured` - Get featured listings
- `GET /api/listings/latest?limit=10` - Get latest listings
- `GET /api/listings?page=0&size=20` - Get paginated listings
- `GET /api/listings/search?q=search_term` - Search listings
- `GET /api/health` - Health check endpoint

## Deployment

The application can be deployed to various platforms with multiple configuration options:

### Option 1: Vercel Deployment (Recommended)

1. **Build the application**:
```bash
npm run build
```

2. **Deploy via Vercel web interface**:
- Go to https://vercel.com
- Drag and drop the `dist` folder
- Or connect your GitHub repository

3. **Set Environment Variables**:
```
VITE_API_BASE_URL=https://your-backend.railway.app/api
VITE_APP_ENV=production
```

4. **Alternative CLI deployment**:
```bash
vercel login
vercel --prod
vercel env add VITE_API_BASE_URL production
# Enter: https://your-backend.railway.app/api
```

### Option 2: Railway Deployment

1. **Deploy to Railway**:
```bash
cd Frontend
railway init
railway variables set PORT=3000
railway variables set VITE_API_BASE_URL=https://your-backend.railway.app/api
railway variables set NODE_ENV=production
railway up
```

2. **Configuration files provided**:
- `railway.json` - Railway-specific deployment configuration
- `vercel.json` - Vercel configuration with proper routing
- `public/_redirects` - SPA routing support

### Option 3: Netlify Deployment

1. **Build and deploy**:
```bash
npm run build
# Drag and drop dist/ folder to Netlify
```

## Environment Variables

### Required Variables

```
VITE_API_BASE_URL=https://your-backend.railway.app/api
VITE_APP_ENV=production
VITE_USE_MOCK_API=false
```

### Optional Variables

```
VITE_APP_NAME=Linka
VITE_API_URL=your_api_url
```

### Development Variables

```
VITE_USE_MOCK_API=true
VITE_API_BASE_URL=http://localhost:3001
VITE_APP_ENV=development
```

## Key Components

### Pages
- **Home** - Main landing page with featured listings
- **Categories** - Browse listings by category
- **ListingDetail** - Detailed view of a specific listing
- **Login/Register** - User authentication
- **PostAd** - Create new listings
- **Profile** - User profile management
- **Search** - Search and filter listings
- **BusinessPortal** - Unified B2B business portal (consolidated enterprise solution)

### Features
- Responsive design for mobile and desktop
- Real-time search and filtering
- Image upload and management
- Mobile money integration for payments
- User authentication and authorization
- Category management
- Listing management
- Enterprise business portal with API key and webhook management

## Media Error Handling

The application includes comprehensive media error handling to prevent AbortError issues:

### MediaErrorHandler Utility

A utility class that handles media-related AbortError issues:

```typescript
import { MediaErrorHandler, useMediaErrorHandling } from '../utils/mediaErrorHandler';

// Using the utility class directly
MediaErrorHandler.speakText('Hello, this is a test message');
MediaErrorHandler.cancelSpeech();

// Using the React hook
const { handleSpeech, safePlay, showSafeNotification } = useMediaErrorHandling();

// Safe speech synthesis
handleSpeech('Payment successful!');

// Safe audio playback
const audio = MediaErrorHandler.createSafeAudio('/notification.mp3');
await safePlay(audio);

// Safe notifications
showSafeNotification('Success', { body: 'Your action was completed' });
```

### MediaErrorBoundary Component

A specialized React error boundary for media errors:

```tsx
<MediaErrorBoundary>
  <Layout>
    <Routes>
      {/* Your routes */}
    </Routes>
  </Layout>
</MediaErrorBoundary>
```

This handles:
- Speech Synthesis API interruptions
- Browser notifications with audio conflicts
- Multiple audio/video elements playing simultaneously
- Browser extensions triggering audio operations

## Configuration Files

### Build Configuration
- **`vite.config.ts`** - Vite configuration with proxy setup for development
- **`package.json`** - Dependencies and scripts
- **`tailwind.config.js`** - Tailwind CSS configuration
- **`tsconfig.json`** - TypeScript configuration

### Deployment Configuration
- **`railway.json`** - Railway deployment configuration
- **`vercel.json`** - Vercel deployment configuration
- **`netlify.toml`** - Netlify configuration
- **`public/_redirects`** - SPA routing for static hosting

### Environment Files
- **`.env`** - Default configuration with fallbacks
- **`.env.development`** - Development environment settings
- **`.env.local`** - Local development configuration
- **`.env.production`** - Production environment settings

## Troubleshooting

### Development Issues

#### Proxy Configuration
- Ensure you're using the startup scripts for proper proxy setup
- The Vite proxy configuration forwards `/api` requests to the mock API server
- Verify mock API is running on port 3001

#### Image Loading Issues
- The app properly handles both external image URLs and local image paths
- Fallback images will be shown if loading fails
- Image URLs are correctly constructed for both API and external sources

#### Environment Variable Conflicts
- Ensure consistent API base URLs across environment files
- Use `VITE_API_BASE_URL` for backend connections
- Use `VITE_USE_MOCK_API=true` for development

### Deployment Issues

#### Build Failures
- Ensure Node.js version 16+ is installed
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`

#### Caddy Installation Errors (Railway)
- Use the new `railway.json` configuration with NIXPACKS builder
- The deployment now uses Railway's built-in static hosting
- No external dependencies that can fail

#### SPA Routing Issues
- Ensure `_redirects` file exists in `public/` folder
- Configure proper routing in `vercel.json` for Vercel
- Check that all routes redirect to `index.html`

### Media Error AbortError Issues

If you encounter `Uncaught (in promise) AbortError: The play() request was interrupted by a call to pause()`:

1. **Use MediaErrorHandler**: Replace direct audio/speech calls with the provided utilities
2. **Check Browser Extensions**: Test in incognito mode to disable extensions
3. **Validate Audio Sources**: Ensure audio files exist and are accessible
4. **Check Permissions**: Ensure notification permissions are granted

```typescript
// Debug logging
console.log('Speech synthesis supported:', !!window.speechSynthesis);
console.log('Notification permission:', Notification.permission);
```

## Development Environment Fixes Implemented

### 1. Vite Proxy Configuration
- **Problem**: No proxy configuration was set up in Vite, causing API requests to fail
- **Solution**: Added proper proxy configuration in `vite.config.ts` to forward `/api` requests to the mock API server

### 2. Malformed Image URLs
- **Problem**: Image URLs were being incorrectly constructed, resulting in URLs like `/api/uploads/listings/1/https://via.placeholder.com/400x300`
- **Solution**: Updated `ListingCard.tsx` and `ListingDetail.tsx` to properly handle both full URLs and relative paths

### 3. Environment Variable Conflicts
- **Problem**: Conflicting API base URLs between environment files
- **Solution**: Ensured consistent configuration across environment files

### 4. Media Error Handling
- **Problem**: AbortError issues with audio and speech synthesis
- **Solution**: Implemented comprehensive media error handling with `MediaErrorHandler` utility

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes and commit: `git commit -m 'Add new feature'`
4. Push to the branch: `git push origin feature/new-feature`
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository.

---

## Complete B2B Implementation Summary

### What Was Accomplished

The original issue was that B2B components were not visible after app launch because they existed in the backend API but were never implemented in the frontend user interface. This has been completely resolved with:

1. **Complete B2B API Service** with TypeScript interfaces for all B2B entities
2. **Unified Business Portal** consolidating all business functionality
3. **Enterprise-grade features** with professional UI and comprehensive management tools
4. **Multiple deployment options** supporting Railway, Vercel, and Netlify
5. **Media error handling** preventing application crashes
6. **Development environment optimization** with proper proxy setup and mock API

### Navigation Access Points

#### Public Access
- **Main navigation**: "Business" link → Partner Registration
- **URL direct**: `/app/partner/register`

#### Authenticated Users
- **User dropdown**: "Partner Dashboard" link
- **Main navigation**: "Business" link → Partner Registration
- **URL direct**: `/app/partners/dashboard`, `/app/partners/api-keys`, `/app/partners/webhooks`

### Expected Results

After implementation, users can:

1. **Register as Partners**: Navigate to Business → Partner Registration
2. **Manage API Keys**: Access Partner Dashboard → API Keys tab
3. **Configure Webhooks**: Access Partner Dashboard → Webhooks tab
4. **Monitor Usage**: View API usage statistics in Partner Dashboard
5. **Test Integrations**: Test webhook endpoints and monitor delivery rates

The implementation maintains the sophisticated enterprise-level features while providing an intuitive interface for business partner onboarding, with complete preservation of all app design and functionality.