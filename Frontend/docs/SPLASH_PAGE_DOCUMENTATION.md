# SplashPage Component Documentation

A comprehensive, production-ready React TypeScript splash page component with advanced features including loading progress simulation, accessibility support, error handling, and smooth animations.

## Features

### Core Features
- ✅ **Loading Progress Simulation** - Realistic loading phases with progress tracking
- ✅ **Smooth Animations** - Framer Motion powered animations with reduced motion support
- ✅ **Responsive Design** - Optimized for desktop, tablet, and mobile devices
- ✅ **Error Handling** - Comprehensive error boundaries and user-friendly error messages
- ✅ **Accessibility** - ARIA labels, keyboard navigation, and screen reader support
- ✅ **Performance Monitoring** - Built-in performance tracking and analytics
- ✅ **State Management** - Modern React hooks for efficient state management
- ✅ **TypeScript** - Full TypeScript support with comprehensive typing

### Advanced Features
- 🔧 **Customizable Loading Phases** - Configurable loading tasks and durations
- 🎯 **Smart Error Recovery** - Retry mechanisms and fallback states
- 📱 **Cross-browser Compatibility** - Works across all modern browsers
- ⚡ **Performance Optimized** - Lazy loading, efficient rendering, optimized bundle size
- 🎨 **Brand Customization** - Easy theming and branding integration
- 🔄 **Controlled/Uncontrolled Modes** - Flexible integration patterns

## Installation

```bash
npm install framer-motion
# or
yarn add framer-motion
```

## Basic Usage

### Simple Implementation

```tsx
import React from 'react';
import SplashPage from './pages/SplashPage';

function App() {
  return (
    <div>
      <SplashPage 
        duration={4000}
        onLoadingComplete={() => console.log('Loading complete!')}
        redirectTo="/home"
      />
    </div>
  );
}
```

### Advanced Implementation

```tsx
import React, { useState } from 'react';
import SplashPage, { SplashPageProps } from './pages/SplashPage';

function App() {
  const [showSplash, setShowSplash] = useState(true);

  const handleLoadingComplete = () => {
    console.log('Application is ready!');
    setShowSplash(false);
  };

  const handleError = (error: Error) => {
    console.error('Splash page error:', error);
    // Handle error (e.g., show error boundary, send to analytics)
  };

  if (!showSplash) return <MainApp />;

  return (
    <SplashPage
      duration={5000}
      enableProgress={true}
      showProgressBar={true}
      onLoadingComplete={handleLoadingComplete}
      onError={handleError}
      redirectTo="/app/home"
      loadingMessage="Initializing application..."
      errorMessage="Failed to load application"
      enableKeyboardNavigation={true}
      preloadAssets={true}
      className="custom-splash-class"
    />
  );
}
```

## API Reference

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `duration` | `number` | `4000` | Total loading duration in milliseconds |
| `onLoadingComplete` | `() => void` | `undefined` | Callback when loading completes |
| `onError` | `(error: Error) => void` | `undefined` | Callback when error occurs |
| `enableProgress` | `boolean` | `true` | Enable loading progress simulation |
| `showProgressBar` | `boolean` | `true` | Show progress bar UI |
| `redirectTo` | `string` | `'/app/home'` | Route to navigate after completion |
| `loadingMessage` | `string` | `'Loading...'` | Default loading message |
| `errorMessage` | `string` | `'Failed to load application'` | Default error message |
| `className` | `string` | `''` | Additional CSS classes |
| `enableKeyboardNavigation` | `boolean` | `true` | Enable keyboard shortcuts |
| `preloadAssets` | `boolean` | `true` | Enable asset preloading |

### Loading Phases

The component simulates the following loading phases:

1. **Authenticating** (800ms) - Simulates authentication checks
2. **Loading Data** (1200ms) - Simulates data fetching
3. **Loading Assets** (600ms) - Simulates asset loading
4. **Optimizing Cache** (400ms) - Simulates cache optimization
5. **Ready** (300ms) - Final preparation phase

## Accessibility Features

### Keyboard Navigation
- `Escape` - Skip splash screen
- `Enter/Space` - Retry on error state
- `Tab` - Navigate through interactive elements

### ARIA Support
- `role="application"` - Identifies as application
- `aria-label` - Descriptive labels for screen readers
- `aria-live` - Dynamic content announcements
- `aria-describedby` - Additional context

### Screen Reader Support
- Progress announcements
- Error state notifications
- Loading phase updates
- Status changes

## Responsive Design

The component automatically adapts to different screen sizes:

### Desktop (>1024px)
- Full-size logo (320px)
- Centered layout
- Complete feature set

### Tablet (769px - 1024px)
- Medium logo (280px)
- Optimized spacing
- Touch-friendly interactions

### Mobile (≤768px)
- Compact logo (200px)
- Mobile-optimized layout
- Touch gestures support

## Performance Optimization

### Bundle Size Optimization
- Tree-shaking compatible
- Minimal dependencies
- Lazy loading ready
- Code splitting friendly

### Runtime Performance
- `requestAnimationFrame` for smooth animations
- `useReducedMotion` for accessibility
- Efficient re-renders with React.memo
- Optimized event handlers

### Performance Monitoring
```typescript
import { performanceMonitor } from './utils/splashPagePerformance';

// Automatic monitoring
performanceMonitor.start();
// ... loading process
const metrics = performanceMonitor.end();

// Check performance budget
import { checkPerformanceBudget } from './utils/splashPagePerformance';
const isWithinBudget = checkPerformanceBudget(metrics);
```

## Error Handling

### Error Boundary
The component includes a built-in error boundary that:
- Catches rendering errors
- Provides user-friendly error UI
- Offers retry functionality
- Logs errors for debugging

### Custom Error Handling
```tsx
const handleError = (error: Error) => {
  // Send to analytics
  analytics.track('splash_page_error', { error: error.message });
  
  // Show custom error UI
  setShowCustomError(true);
  
  // Retry logic
  setTimeout(() => {
    window.location.reload();
  }, 5000);
};
```

## Customization

### Styling
```css
/* Custom CSS classes */
.splash-page-container {
  background: linear-gradient(45deg, #your-colors);
}

.splash-logo {
  animation: your-custom-animation;
}

/* Tailwind classes */
<SplashPage className="bg-gradient-to-br from-purple-500 to-pink-500" />
```

### Theming
```tsx
// Custom error fallback
const CustomErrorFallback = ({ error, retry }) => (
  <div className="error-container">
    <h2>Custom Error UI</h2>
    <p>{error.message}</p>
    <button onClick={retry}>Custom Retry</button>
  </div>
);

<SplashPage fallback={CustomErrorFallback} />
```

## Hooks

### useSplashPage
```typescript
import { useSplashPage } from './hooks/useSplashPage';

function CustomComponent() {
  const {
    isVisible,
    progress,
    phase,
    startLoading,
    skipLoading,
    retryLoading,
  } = useSplashPage({
    duration: 3000,
    onLoadingComplete: () => console.log('Done!'),
  });

  return (
    <div>
      {isVisible && (
        <div>
          <p>Progress: {Math.round(progress * 100)}%</p>
          <p>Phase: {phase}</p>
          <button onClick={skipLoading}>Skip</button>
        </div>
      )}
    </div>
  );
}
```

### Context Provider
```tsx
import { SplashPageProvider, useControlledSplashPage } from './contexts/SplashPageContext';

// Provider setup
<SplashPageProvider defaultOptions={{ duration: 3000 }}>
  <App />
</SplashPageProvider;

// Usage
function MyComponent() {
  const { show, hide } = useControlledSplashPage();
  
  const handleLongOperation = async () => {
    show({ loadingMessage: 'Processing...' });
    await longOperation();
    hide();
  };
  
  return <button onClick={handleLongOperation}>Start Process</button>;
}
```

## Browser Support

### Supported Browsers
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

### Fallbacks
- CSS Grid → Flexbox
- Framer Motion → CSS animations
- Modern APIs → Polyfills
- ES2020 → Babel transpilation

## Testing

### Unit Tests
```bash
npm test SplashPage.test.tsx
```

### Test Coverage
- Component rendering
- State management
- Error handling
- Accessibility
- Performance monitoring
- Keyboard navigation
- Responsive behavior

### Testing Utilities
```typescript
// Mock performance monitor
jest.mock('./utils/splashPagePerformance', () => ({
  performanceMonitor: {
    start: jest.fn(),
    end: jest.fn(),
    recordError: jest.fn(),
  },
}));
```

## Migration Guide

### From v1 to v2
```typescript
// Old
<SplashPage 
  duration={3000}
  onComplete={handleComplete}
/>

// New
<SplashPage 
  duration={3000}
  onLoadingComplete={handleComplete}
  enableProgress={true}
/>
```

### Adding to Existing App
1. Install dependencies: `npm install framer-motion`
2. Replace existing splash components
3. Update routing configuration
4. Add error boundaries
5. Test accessibility compliance

## Troubleshooting

### Common Issues

**Animation not working**
- Ensure Framer Motion is installed
- Check for reduced motion preferences
- Verify CSS animations are not conflicting

**Performance issues**
- Monitor bundle size
- Check for memory leaks
- Use performance monitoring tools

**Accessibility problems**
- Test with screen readers
- Verify keyboard navigation
- Check ARIA labels

**Browser compatibility**
- Use appropriate polyfills
- Test across different browsers
- Provide fallback styles

## Contributing

### Development Setup
```bash
git clone <repository>
cd linka-frontend
npm install
npm run dev
```

### Code Style
- ESLint configuration
- Prettier formatting
- TypeScript strict mode
- Accessibility guidelines

### Pull Request Process
1. Fork the repository
2. Create feature branch
3. Add tests for new features
4. Update documentation
5. Submit pull request

## License

MIT License - see LICENSE file for details.

## Support

For support and questions:
- 📧 Email: support@linka.com
- 📖 Documentation: [LinkA Docs](https://docs.linka.com)
- 🐛 Issues: [GitHub Issues](https://github.com/linka/frontend/issues)