import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { AuthProvider } from './contexts/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import { MediaErrorBoundary } from './components/MediaErrorBoundary';
import Layout from './components/layout/Layout';
import { Loading, FullPageLoading } from './components/ui/Loading';
import './App.css';

// Lazy load page components for code splitting
const SplashPage = lazy(() => import('./pages/SplashPage'));
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const PostAd = lazy(() => import('./pages/PostAd'));
const Profile = lazy(() => import('./pages/Profile'));
const Categories = lazy(() => import('./pages/Categories'));
const Search = lazy(() => import('./pages/Search'));
const About = lazy(() => import('./pages/About'));
const ListingDetail = lazy(() => import('./pages/ListingDetail'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const ChatbotPage = lazy(() => import('./pages/ChatbotPage'));
const HelpPage = lazy(() => import('./pages/HelpPage'));

// Create React Query client with optimized caching
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      staleTime: 10 * 60 * 1000, // 10 minutes for better caching
      cacheTime: 30 * 60 * 1000, // 30 minutes cache retention
    },
    mutations: {
      retry: 1,
    },
  },
});

// Query key factory for consistent cache keys
export const queryKeys = {
  // Auth
  auth: {
    me: ['auth', 'me'],
    profile: (id: number) => ['auth', 'profile', id],
  },
  
  // Listings
  listings: {
    all: ['listings'],
    lists: () => [...queryKeys.listings.all, 'list'],
    list: (filters: any) => [...queryKeys.listings.all, 'list', filters],
    details: () => [...queryKeys.listings.all, 'detail'],
    detail: (id: number) => [...queryKeys.listings.all, 'detail', id],
    categories: () => [...queryKeys.listings.all, 'categories'],
  },
  
  // Categories
  categories: {
    all: ['categories'],
    trees: () => [...queryKeys.categories.all, 'tree'],
    tree: (slug: string) => [...queryKeys.categories.all, 'tree', slug],
  },
  
  // Search
  search: {
    query: (query: string, filters?: any) => ['search', query, filters],
    suggestions: (query: string) => ['search', 'suggestions', query],
    history: () => ['search', 'history'],
  },
} as const;

// Lazy-loaded page components with Suspense wrappers
const LazySplashPage = () => (
  <Suspense fallback={<FullPageLoading text="Loading..." />}>
    <SplashPage />
  </Suspense>
);

const LazyHome = () => (
  <Suspense fallback={<FullPageLoading text="Loading Home..." />}>
    <Home />
  </Suspense>
);

const LazyLogin = () => (
  <Suspense fallback={<FullPageLoading text="Loading Login..." />}>
    <Login />
  </Suspense>
);

const LazyRegister = () => (
  <Suspense fallback={<FullPageLoading text="Loading Register..." />}>
    <Register />
  </Suspense>
);

const LazyPostAd = () => (
  <Suspense fallback={<FullPageLoading text="Loading Post Ad..." />}>
    <PostAd />
  </Suspense>
);

const LazyProfile = () => (
  <Suspense fallback={<FullPageLoading text="Loading Profile..." />}>
    <Profile />
  </Suspense>
);

const LazyCategories = () => (
  <Suspense fallback={<FullPageLoading text="Loading Categories..." />}>
    <Categories />
  </Suspense>
);

const LazySearch = () => (
  <Suspense fallback={<FullPageLoading text="Loading Search..." />}>
    <Search />
  </Suspense>
);

const LazyAbout = () => (
  <Suspense fallback={<FullPageLoading text="Loading About..." />}>
    <About />
  </Suspense>
);

const LazyListingDetail = () => (
  <Suspense fallback={<FullPageLoading text="Loading Listing..." />}>
    <ListingDetail />
  </Suspense>
);

const LazyCategoryPage = () => (
  <Suspense fallback={<FullPageLoading text="Loading Category..." />}>
    <CategoryPage />
  </Suspense>
);

const LazyChatbotPage = () => (
  <Suspense fallback={<FullPageLoading text="Loading Chatbot..." />}>
    <ChatbotPage />
  </Suspense>
);

const LazyHelpPage = () => (
  <Suspense fallback={<FullPageLoading text="Loading Help..." />}>
    <HelpPage />
  </Suspense>
);

// Lazy-loaded B2B page components
const LazyBusinessPortal = lazy(() => import('./pages/BusinessPortal'));
const LazyPartnerRegistration = lazy(() => import('./pages/PartnerRegistration'));
const LazySettings = lazy(() => import('./pages/Settings'));



const LazyBusinessPortalWrapper = () => (
  <Suspense fallback={<FullPageLoading text="Loading Business Portal..." />}>
    <LazyBusinessPortal />
  </Suspense>
);

const LazyPartnerRegistrationWrapper = () => (
  <Suspense fallback={<FullPageLoading text="Loading Partner Registration..." />}>
    <LazyPartnerRegistration />
  </Suspense>
);

const LazySettingsWrapper = () => (
  <Suspense fallback={<FullPageLoading text="Loading Settings..." />}>
    <LazySettings />
  </Suspense>
);

function App() {
  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        // You can add custom error handling here
        console.error('App-level error caught:', error, errorInfo);
      }}
    >
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Router>
            <MediaErrorBoundary>
              <Routes>
                {/* Splash page - runs on app launch */}
                <Route path="/" element={<LazySplashPage />} />
                
                {/* Splash page - dedicated route */}
                <Route path="/splash" element={<LazySplashPage />} />
                
                {/* All other routes with layout */}
                <Route path="/app/*" element={
                  <Layout>
                    <Routes>
                      {/* Home page */}
                      <Route path="home" element={<LazyHome />} />
                      
                      {/* Other public routes */}
                      <Route path="login" element={<LazyLogin />} />
                      <Route path="register" element={<LazyRegister />} />
                      <Route path="about" element={<LazyAbout />} />
                      <Route path="categories" element={<LazyCategories />} />
                      <Route path="category/:slug" element={<LazyCategoryPage />} />
                      <Route path="search" element={<LazySearch />} />
                      <Route path="listing/:id" element={<LazyListingDetail />} />
                      
                      {/* Protected routes */}
                      <Route path="post-ad" element={<LazyPostAd />} />
                      <Route path="profile" element={<LazyProfile />} />
                      <Route path="settings" element={<LazySettingsWrapper />} />
                      
                      {/* New pages */}
                      <Route path="chatbot" element={<LazyChatbotPage />} />
                      <Route path="help" element={<LazyHelpPage />} />
                      
                      {/* B2B Business Portal - Consolidated */}
                      <Route path="business" element={<LazyBusinessPortalWrapper />} />
                      
                      {/* Partner Registration */}
                      <Route path="partner-registration" element={<LazyPartnerRegistrationWrapper />} />
                      
                      {/* Redirect old home route */}
                      <Route path="*" element={<RedirectToHome />} />
                    </Routes>
                  </Layout>
                } />
                
                {/* Legacy route redirects */}
                <Route path="/home" element={<RedirectToSplash />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </MediaErrorBoundary>
          </Router>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

// Redirect component for old home route
const RedirectToSplash: React.FC = () => {
  const navigate = useNavigate();
  React.useEffect(() => {
    navigate('/');
  }, [navigate]);
  return <div>Redirecting to splash page...</div>;
};

// Redirect component for app routes
const RedirectToHome: React.FC = () => {
  const navigate = useNavigate();
  React.useEffect(() => {
    navigate('/app/home');
  }, [navigate]);
  return <div>Redirecting to app...</div>;
};

// Not Found component
const NotFound: React.FC = () => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#f8fafc'
  }}>
    <div style={{
      textAlign: 'center',
      padding: '40px'
    }}>
      <h1 style={{
        fontSize: '4rem',
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: '16px'
      }}>404</h1>
      <p style={{
        fontSize: '1.25rem',
        color: '#64748b',
        marginBottom: '32px'
      }}>Page not found</p>
      <a
        href="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '12px 24px',
          border: 'none',
          backgroundColor: '#3b82f6',
          color: 'white',
          textDecoration: 'none',
          borderRadius: '8px',
          fontWeight: '500',
          cursor: 'pointer'
        }}
      >
        Go back home
      </a>
    </div>
  </div>
);

export default App;