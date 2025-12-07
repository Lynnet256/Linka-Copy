import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Link as RouterLink } from 'react-router-dom';
import { ChevronDown, Filter, ArrowLeft } from 'lucide-react';
import { listingService, Listing, ListingSearchParams } from '../services/listingService';
import { enhancedCategoryService, Category } from '../services/enhancedCategoryService';
import ListingGrid from '../components/ListingGrid';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Loading } from '../components/ui/Loading';

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [showFilters, setShowFilters] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 20;

  // Fetch category details
  const { data: category, isLoading: categoryLoading } = useQuery(
    ['category', slug],
    () => enhancedCategoryService.getCategoryBySlug(slug!),
    {
      enabled: !!slug,
      onError: () => {
        navigate('/categories');
      },
    }
  );

  // Fetch listings for this category
  const { data: listingsData, isLoading: listingsLoading } = useQuery(
    ['categoryListings', slug, currentPage, pageSize],
    () => listingService.getListingsByCategory(
      category?.id || 0,
      currentPage,
      pageSize
    ),
    {
      enabled: !!category,
      keepPreviousData: true,
    }
  );

  // Handle favorite toggle
  const handleFavorite = async (listingId: number) => {
    try {
      await listingService.toggleFavorite(listingId);
      setFavorites(prev => 
        prev.includes(listingId) 
          ? prev.filter(id => id !== listingId)
          : [...prev, listingId]
      );
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  // Get default icon for category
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

  if (categoryLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center min-h-64">
          <Loading size="lg" text="Loading category..." />
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Category Not Found</h1>
          <p className="text-gray-600 mb-6">The category you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/categories')}>
            Browse All Categories
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
        <RouterLink to="/" className="hover:text-blue-600">Home</RouterLink>
        <span>/</span>
        <RouterLink to="/categories" className="hover:text-blue-600">Categories</RouterLink>
        <span>/</span>
        <span className="text-gray-900 font-medium">{category.name}</span>
      </div>

      {/* Back button */}
      <Button
        variant="outline"
        onClick={() => navigate('/categories')}
        className="mb-6 flex items-center gap-2"
      >
        <ArrowLeft size={16} />
        Back to Categories
      </Button>

      {/* Category Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-8 mb-8">
        <div className="flex items-center gap-6">
          <div className="text-6xl">
            {category.emojiSymbol || getCategoryIcon(category.name)}
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">{category.name}</h1>
            {category.description && (
              <p className="text-xl text-gray-600 mb-4">{category.description}</p>
            )}
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>{listingsData?.totalElements || 0} items available</span>
              {category.isFeatured && (
                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                  Featured
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">
              {listingsData ? (
                `Showing ${listingsData.content.length} of ${listingsData.totalElements} results`
              ) : (
                'Browse Items'
              )}
            </h2>
            
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <Filter size={16} />
              Filters
              <ChevronDown 
                size={16} 
                className={`transition-transform ${showFilters ? 'rotate-180' : ''}`}
              />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Listings Grid */}
      <ListingGrid
        listings={listingsData?.content || []}
        loading={listingsLoading}
        onFavorite={handleFavorite}
        favoritedIds={favorites}
        emptyMessage="No items found in this category"
        emptyDescription="Be the first to post an item in this category!"
      />

      {/* Pagination */}
      {listingsData && listingsData.totalPages > 1 && (
        <div className="flex justify-center mt-12">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              disabled={currentPage === 0}
              onClick={() => setCurrentPage(prev => prev - 1)}
            >
              Previous
            </Button>
            
            <span className="px-4 py-2 text-sm text-gray-600">
              Page {currentPage + 1} of {listingsData.totalPages}
            </span>
            
            <Button
              variant="outline"
              disabled={currentPage >= listingsData.totalPages - 1}
              onClick={() => setCurrentPage(prev => prev + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}