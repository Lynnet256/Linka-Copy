import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { TrendingUp, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { listingService } from '../services/listingService';
import { enhancedCategoryService } from '../services/enhancedCategoryService';
import { useNavigationService } from '../services/navigationService';
import ListingGrid from '../components/ListingGrid';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { CategoryLoading, EnhancedLoading } from '../components/ui/EnhancedLoading';

export default function Home() {
  const { isAuthenticated } = useAuth();
  const navigationService = useNavigationService();

  // Fetch featured listings
  const { data: featuredListings, isLoading: featuredLoading } = useQuery(
    'featuredListings',
    () => listingService.getFeaturedListings(),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  // Fetch latest listings
  const { data: latestListings, isLoading: latestLoading } = useQuery(
    'latestListings',
    () => listingService.getLatestListings(8),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  // Fetch popular categories using enhanced service
  const { data: categoriesData, isLoading: categoriesLoading } = useQuery(
    'popularCategories',
    async () => {
      const result = await enhancedCategoryService.getPopularCategories(8);
      return result;
    },
    {
      staleTime: 10 * 60 * 1000, // 10 minutes
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    }
  );

  const categories = categoriesData?.categories || [];

  const handlePostAdClick = async () => {
    await navigationService.navigateToStartSelling({
      onSuccess: () => console.log('Navigated to post ad'),
      onError: (error) => console.error('Navigation error:', error)
    });
  };

  const handleSearchClick = async () => {
    await navigationService.navigateToSearch(undefined, {
      onSuccess: () => console.log('Navigated to search'),
      onError: (error) => console.error('Navigation error:', error)
    });
  };

  const getCategoryIcon = (categoryName: string): string => {
    const name = categoryName.toLowerCase();
    
    if (name.includes('electronic') || name.includes('phone') || name.includes('computer')) {
      return '💻';
    }
    if (name.includes('furniture') || name.includes('home')) {
      return '🪑';
    }
    if (name.includes('clothing') || name.includes('fashion') || name.includes('apparel')) {
      return '👕';
    }
    if (name.includes('book')) {
      return '📚';
    }
    if (name.includes('sport') || name.includes('fitness')) {
      return '⚽';
    }
    if (name.includes('car') || name.includes('vehicle') || name.includes('automotive')) {
      return '🚗';
    }
    if (name.includes('garden') || name.includes('plant')) {
      return '🌱';
    }
    if (name.includes('music') || name.includes('audio')) {
      return '🎵';
    }
    if (name.includes('food') || name.includes('restaurant')) {
      return '🍽️';
    }
    if (name.includes('beauty') || name.includes('cosmetic')) {
      return '💄';
    }
    if (name.includes('baby') || name.includes('kid')) {
      return '👶';
    }
    if (name.includes('pet') || name.includes('animal')) {
      return '🐕';
    }
    
    return '📦';
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              Welcome to LinkA
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Your trusted marketplace for buying and selling items locally in Uganda
            </p>
            <p className="text-lg mb-10 text-blue-200 max-w-2xl mx-auto">
              Connect with your community, discover great deals, and start selling today!
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={handlePostAdClick}
                size="lg"
                className="bg-yellow-500 hover:bg-yellow-400 text-red-900 px-8 py-4 text-lg font-semibold shadow-lg"
              >
                Start Selling
              </Button>
              <Button
                onClick={handleSearchClick}
                size="lg"
                className="px-8 py-4 text-lg font-semibold shadow-lg text-white border-2 border-white/30 backdrop-blur-sm hover:border-white hover:shadow-xl transition-all duration-300"
                style={{
                  background: 'linear-gradient(135deg, rgba(75, 14, 30, 0.9), rgba(108, 31, 47, 0.9))'
                }}
              >
                Browse Categories
              </Button>
            </div>
          </div>
        </div>
      </section>



      {/* Featured Categories */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Browse Categories</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Explore our wide range of categories to find exactly what you're looking for
            </p>
          </div>

          {categoriesLoading ? (
            <CategoryLoading />
          ) : categories && categories.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {categories.map((category) => (
                <Link key={category.id} to={`/category/${category.slug}`}>
                  <Card className="hover:shadow-lg transition-shadow duration-300 cursor-pointer group">
                    <CardContent className="p-6 text-center">
                      <div className="text-4xl mb-3">
                        {category.emojiSymbol || getCategoryIcon(category.name)}
                      </div>
                      <h3 className="font-semibold text-lg mb-2 text-gray-900 group-hover:text-blue-600 transition-colors">
                        {category.name}
                      </h3>
                      <p className="text-gray-600 text-sm">
                        {category.itemCount || 0} items
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600">No categories available at the moment.</p>
            </div>
          )}

          <div className="text-center mt-8">
            <Button
              onClick={() => navigationService.navigateToCategories()}
              variant="outline"
              className="px-8 py-3"
            >
              View All Categories
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 w-12 h-12 rounded-full flex items-center justify-center mr-4">
                <TrendingUp className="text-white" size={24} />
              </div>
              <div>
                <h2 className="text-4xl font-bold text-gray-900 mb-2">Featured Listings</h2>
                <p className="text-gray-600 text-lg">Hand-picked premium items from our trusted community</p>
              </div>
            </div>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-600 mx-auto rounded-full"></div>
          </div>

          {featuredLoading ? (
            <EnhancedLoading size="lg" text="Loading featured items..." />
          ) : featuredListings && featuredListings.length > 0 ? (
            <ListingGrid
              listings={featuredListings}
              loading={featuredLoading}
              emptyMessage="No featured listings available"
            />
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600">No featured listings available at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Latest Listings */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-gradient-to-r from-green-500 to-teal-600 w-12 h-12 rounded-full flex items-center justify-center mr-4">
                <Clock className="text-white" size={24} />
              </div>
              <div>
                <h2 className="text-4xl font-bold text-gray-900 mb-2">Latest Listings</h2>
                <p className="text-gray-600 text-lg">Fresh items posted by our active community members</p>
              </div>
            </div>
            <div className="w-24 h-1 bg-gradient-to-r from-green-500 to-teal-600 mx-auto rounded-full"></div>
          </div>

          {latestLoading ? (
            <EnhancedLoading size="lg" text="Loading latest items..." />
          ) : latestListings && latestListings.length > 0 ? (
            <ListingGrid
              listings={latestListings}
              loading={latestLoading}
              emptyMessage="No latest listings available"
            />
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600">No listings available at the moment.</p>
            </div>
          )}

          <div className="text-center mt-8">
            <Button
              onClick={handleSearchClick}
              className="px-8 py-3"
            >
              Browse All Items
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose LinkA?</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We're building the most trusted marketplace for East Africa
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center">
              <CardContent className="p-8">
                <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-4">Trusted Platform</h3>
                <p className="text-gray-600">
                  Secure transactions and verified users for safe trading within Uganda
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="p-8">
                <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-4">Local Community</h3>
                <p className="text-gray-600">
                  Connect with people in your neighborhood for easy pickups and local deals
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="p-8">
                <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-4">Free to Use</h3>
                <p className="text-gray-600">
                  No hidden fees or subscription costs. Start selling today with mobile money integration
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section 
        className="py-16 text-white"
        style={{
          background: 'linear-gradient(135deg, rgba(75, 14, 30, 0.95), rgba(108, 31, 47, 0.95))'
        }}
      >
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Selling?</h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands of sellers in Uganda who trust LinkA to sell their items
          </p>
          <Button
            onClick={handlePostAdClick}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-400 text-red-900 px-8 py-4 text-lg font-semibold shadow-lg"
          >
            {isAuthenticated ? 'Post Your First Ad' : 'Sign Up & Start Selling'}
          </Button>
        </div>
      </section>
    </div>
  );
}