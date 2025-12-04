import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import './App.css';

// Simple Loading Component
const Loading: React.FC<{ text?: string }> = ({ text = 'Loading...' }) => (
  <div className="flex items-center justify-center min-h-screen bg-gray-50">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
      <p className="text-gray-600">{text}</p>
    </div>
  </div>
);

// Simple Error Boundary
class SimpleErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Error caught by boundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
          <div className="text-center p-8">
            <h2 className="text-2xl font-bold text-red-600 mb-4">Something went wrong</h2>
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              onClick={() => this.setState({ hasError: false })}
            >
              Try again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Simple Navbar
const Navbar: React.FC = () => (
  <nav className="bg-white shadow-sm border-b border-gray-200">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between h-16">
        <div className="flex items-center">
          <Link to="/" className="flex-shrink-0 flex items-center">
            <h1 className="text-xl font-bold text-blue-600">Linka</h1>
          </Link>
        </div>
        <div className="flex items-center space-x-4">
          <Link to="/home" className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">
            Home
          </Link>
          <Link to="/categories" className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">
            Categories
          </Link>
          <Link to="/search" className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">
            Search
          </Link>
          <Link to="/about" className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">
            About
          </Link>
        </div>
      </div>
    </div>
  </nav>
);

// Simple Layout
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen bg-gray-50">
    <Navbar />
    <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      {children}
    </main>
  </div>
);

// Simple Home Page
const Home: React.FC = () => {
  const [listings] = useState([
    { id: 1, title: 'Sample Listing 1', price: '$100', description: 'A great product' },
    { id: 2, title: 'Sample Listing 2', price: '$150', description: 'Another great product' },
    { id: 3, title: 'Sample Listing 3', price: '$200', description: 'Premium quality item' },
  ]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Welcome to Linka</h1>
        <p className="text-gray-600">Your marketplace for buying and selling</p>
      </div>
      
      <div className="mb-6">
        <div className="flex space-x-4">
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            Post Ad
          </button>
          <button className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300">
            Browse Categories
          </button>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Featured Listings</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((listing) => (
            <div key={listing.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{listing.title}</h3>
              <p className="text-2xl font-bold text-blue-600 mb-2">{listing.price}</p>
              <p className="text-gray-600 mb-4">{listing.description}</p>
              <button className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700">
                View Details
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Simple Categories Page
const Categories: React.FC = () => {
  const categories = [
    { id: 1, name: 'Electronics', count: 150, slug: 'electronics' },
    { id: 2, name: 'Clothing', count: 200, slug: 'clothing' },
    { id: 3, name: 'Vehicles', count: 75, slug: 'vehicles' },
    { id: 4, name: 'Real Estate', count: 50, slug: 'real-estate' },
    { id: 5, name: 'Jobs', count: 100, slug: 'jobs' },
    { id: 6, name: 'Services', count: 80, slug: 'services' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Categories</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/category/${category.slug}`}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{category.name}</h3>
            <p className="text-gray-600">{category.count} listings</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

// Simple Search Page
const Search: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results] = useState([]);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Search</h1>
      
      <div className="mb-6">
        <div className="flex space-x-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for items..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
            Search
          </button>
        </div>
      </div>

      <div className="text-center py-12">
        <p className="text-gray-500">Enter a search query to find listings</p>
      </div>
    </div>
  );
};

// Simple About Page
const About: React.FC = () => (
  <div>
    <h1 className="text-3xl font-bold text-gray-900 mb-8">About Linka</h1>
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
      <h2 className="text-2xl font-semibold text-gray-900 mb-4">Welcome to Linka</h2>
      <p className="text-gray-600 mb-4">
        Linka is a modern marketplace platform that connects buyers and sellers in a seamless way.
      </p>
      <p className="text-gray-600 mb-4">
        Our mission is to make buying and selling as easy as possible, with a focus on user experience
        and security.
      </p>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">Features</h3>
      <ul className="list-disc list-inside text-gray-600 space-y-2">
        <li>Easy listing creation and management</li>
        <li>Advanced search and filtering</li>
        <li>Secure messaging system</li>
        <li>Mobile-friendly interface</li>
        <li>Multiple payment options</li>
      </ul>
    </div>
  </div>
);

// Simple Category Detail Page
const CategoryDetail: React.FC = () => {
  const listings = [
    { id: 1, title: 'Sample Item 1', price: '$100' },
    { id: 2, title: 'Sample Item 2', price: '$150' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Category Listings</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {listings.map((listing) => (
          <div key={listing.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{listing.title}</h3>
            <p className="text-2xl font-bold text-blue-600 mb-4">{listing.price}</p>
            <button className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700">
              View Details
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// 404 Page
const NotFound: React.FC = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-50">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
      <p className="text-gray-600 mb-8">Page not found</p>
      <Link
        to="/"
        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
      >
        Go back home
      </Link>
    </div>
  </div>
);

// Simple Splash Page
const SplashPage: React.FC = () => {
  const navigate = useNavigate();

  React.useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/home');
    }, 2000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-blue-600">
      <div className="text-center text-white">
        <h1 className="text-4xl font-bold mb-4">Linka</h1>
        <p className="text-xl mb-8">Your Marketplace</p>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  return (
    <SimpleErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<SplashPage />} />
          <Route path="/app" element={<Navigate to="/app/home" replace />} />
          <Route path="/home" element={
            <Layout>
              <Home />
            </Layout>
          } />
          <Route path="/categories" element={
            <Layout>
              <Categories />
            </Layout>
          } />
          <Route path="/search" element={
            <Layout>
              <Search />
            </Layout>
          } />
          <Route path="/about" element={
            <Layout>
              <About />
            </Layout>
          } />
          <Route path="/category/:slug" element={
            <Layout>
              <CategoryDetail />
            </Layout>
          } />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </SimpleErrorBoundary>
  );
}

export default App;