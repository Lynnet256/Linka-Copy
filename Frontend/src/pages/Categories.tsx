import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { enhancedCategoryService } from '../services/enhancedCategoryService';
import { Category } from '../services/categoryService';

import { Card, CardContent } from '../components/ui/Card';
import { CategoryLoading } from '../components/ui/EnhancedLoading';

export default function Categories() {
  const { data: categoriesData, isLoading, error } = useQuery(
    'activeCategories',
    async () => {
      const result = await enhancedCategoryService.getActiveCategories({
        useCache: true,
        fallback: true,
        timeout: 10000
      });
      return result;
    },
    {
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const categories = categoriesData?.categories || [];
  const source = categoriesData?.source || 'api';

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <CategoryLoading />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error Loading Categories</h1>
          <p className="text-gray-600">Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Browse Categories</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Explore our wide range of categories to find exactly what you're looking for
        </p>
      </div>

      {categories && categories.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((category: Category) => (
            <Link key={category.id} to={`/category/${category.slug}`}>
              <Card className="hover:shadow-lg transition-shadow duration-300 cursor-pointer group">
                <CardContent className="p-6 text-center">
                  <div className="text-4xl mb-4">
                    {category.emojiSymbol || getDefaultIcon(category.name)}
                  </div>
                  <h3 className="font-semibold text-lg mb-2 text-gray-900 group-hover:text-blue-600 transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-3">
                    {category.description || `${category.itemCount || 0} items available`}
                  </p>
                  {category.itemCount !== undefined && (
                    <div className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                      {category.itemCount} {category.itemCount === 1 ? 'item' : 'items'}
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Categories Available</h3>
          <p className="text-gray-600">Categories will appear here once they are added to the platform.</p>
        </div>
      )}

      {/* Featured Categories Section */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Popular Categories</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories?.slice(0, 6).map((category: Category) => (
            <Link key={`featured-${category.id}`} to={`/category/${category.slug}`}>
              <Card className="hover:shadow-lg transition-shadow duration-300 cursor-pointer group">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="text-3xl mr-4">
                      {category.emojiSymbol || getDefaultIcon(category.name)}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1 text-gray-900 group-hover:text-blue-600 transition-colors">
                        {category.name}
                      </h3>
                      <p className="text-gray-600 text-sm">
                        {category.itemCount || 0} items available
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

// Helper function to get default icons based on category name
function getDefaultIcon(categoryName: string): string {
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
  
  return '📦'; // Default fallback
}