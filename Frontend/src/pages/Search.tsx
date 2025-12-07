import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Search as SearchIcon, Filter, X, ChevronDown } from 'lucide-react';
import { listingService, Listing, ListingSearchParams } from '../services/listingService';
import { enhancedCategoryService, Category } from '../services/enhancedCategoryService';
import ListingGrid from '../components/ListingGrid';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';

// Validation schema
const searchSchema = z.object({
  search: z.string().optional(),
  categoryId: z.string().optional(),
  location: z.string().optional(),
  minPrice: z.string().optional(),
  maxPrice: z.string().optional(),
  listingType: z.string().optional(),
  conditionType: z.string().optional(),
  sortBy: z.string().optional(),
});

type SearchFormData = z.infer<typeof searchSchema>;

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [showFilters, setShowFilters] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);

  // Initialize form with URL parameters
  const form = useForm<SearchFormData>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      search: searchParams.get('search') || '',
      categoryId: searchParams.get('categoryId') || '',
      location: searchParams.get('location') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      listingType: searchParams.get('listingType') || '',
      conditionType: searchParams.get('conditionType') || '',
      sortBy: searchParams.get('sortBy') || 'createdAt:desc',
    },
  });

  // Load categories
  const { data: categories = [] } = useQuery(
    'categories',
    () => enhancedCategoryService.getActiveCategories().then(result => result.categories)
  );

  // Build search parameters
  const buildSearchParams = (data: SearchFormData): ListingSearchParams => {
    const params: ListingSearchParams = {
      page: 0,
      size: 20,
    };

    if (data.search) params.search = data.search;
    if (data.categoryId) params.categoryId = parseInt(data.categoryId);
    if (data.location) params.location = data.location;
    if (data.minPrice) params.minPrice = parseInt(data.minPrice);
    if (data.maxPrice) params.maxPrice = parseInt(data.maxPrice);
    if (data.listingType) params.listingType = data.listingType as any;
    if (data.conditionType) params.conditionType = data.conditionType as any;

    if (data.sortBy) {
      const [sortField, sortDir] = data.sortBy.split(':');
      params.sortBy = sortField;
      params.sortDir = sortDir as 'asc' | 'desc';
    }

    return params;
  };

  // Search listings query
  const searchQuery = useQuery(
    ['search', Object.fromEntries(searchParams.entries())],
    () => {
      const params = buildSearchParams(form.getValues());
      return listingService.getAllListings(params);
    },
    {
      keepPreviousData: true,
    }
  );

  // Handle form submission
  const onSubmit = (data: SearchFormData) => {
    const params = new URLSearchParams();
    
    Object.entries(data).forEach(([key, value]) => {
      if (value && value.trim() !== '') {
        params.set(key, value);
      }
    });

    setSearchParams(params);
  };

  // Clear filters
  const clearFilters = () => {
    form.reset({
      search: '',
      categoryId: '',
      location: '',
      minPrice: '',
      maxPrice: '',
      listingType: '',
      conditionType: '',
      sortBy: 'createdAt:desc',
    });
    setSearchParams({});
  };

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

  // Popular search terms
  const popularSearches = [
    'iPhone', 'Laptop', 'Furniture', 'Bicycle', 
    'Books', 'Guitar', 'Car', 'House', 'Clothing', 'Electronics'
  ];

  const handlePopularSearch = (term: string) => {
    form.setValue('search', term);
    setSearchParams({ search: term });
  };

  const sortOptions = [
    { value: 'createdAt:desc', label: 'Newest First' },
    { value: 'createdAt:asc', label: 'Oldest First' },
    { value: 'price:asc', label: 'Price: Low to High' },
    { value: 'price:desc', label: 'Price: High to Low' },
    { value: 'viewCount:desc', label: 'Most Popular' },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Search Items</h1>
        <p className="text-gray-600">
          Find exactly what you're looking for in your local community
        </p>
      </div>

      {/* Search Form */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Main Search */}
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search for items, brands, or categories..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                {...form.register('search')}
              />
            </div>

            {/* Filter Toggle */}
            <div className="flex justify-between items-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2"
              >
                <Filter size={16} />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
                <ChevronDown 
                  size={16} 
                  className={`transition-transform ${showFilters ? 'rotate-180' : ''}`}
                />
              </Button>

              <div className="flex items-center gap-4">
                <select
                  className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  {...form.register('sortBy')}
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                
                <Button type="submit" disabled={searchQuery.isLoading}>
                  {searchQuery.isLoading ? 'Searching...' : 'Search'}
                </Button>
              </div>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t">
                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    {...form.register('categoryId')}
                  >
                    <option value="">All Categories</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Location</label>
                  <input
                    type="text"
                    placeholder="Enter location"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    {...form.register('location')}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Min Price</label>
                  <input
                    type="number"
                    placeholder="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    {...form.register('minPrice')}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Max Price</label>
                  <input
                    type="number"
                    placeholder="No limit"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    {...form.register('maxPrice')}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Listing Type</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    {...form.register('listingType')}
                  >
                    <option value="">All Types</option>
                    <option value="SELL">For Sale</option>
                    <option value="BUY">Wanted to Buy</option>
                    <option value="RENT">For Rent</option>
                    <option value="SERVICE">Service</option>
                    <option value="JOB">Job</option>
                    <option value="EVENT">Event</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Condition</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    {...form.register('conditionType')}
                  >
                    <option value="">All Conditions</option>
                    <option value="NEW">New</option>
                    <option value="LIKE_NEW">Like New</option>
                    <option value="GOOD">Good</option>
                    <option value="FAIR">Fair</option>
                    <option value="POOR">Poor</option>
                    <option value="REFURBISHED">Refurbished</option>
                  </select>
                </div>

                <div className="md:col-span-2 lg:col-span-1 flex items-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={clearFilters}
                    className="w-full"
                  >
                    Clear All
                  </Button>
                </div>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Search Results */}
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">
            {searchQuery.data ? (
              `Found ${searchQuery.data.totalElements} results`
            ) : (
              'Search Results'
            )}
          </h2>
        </div>
      </div>

      {/* Results */}
      <ListingGrid
        listings={searchQuery.data?.content || []}
        loading={searchQuery.isLoading}
        onFavorite={handleFavorite}
        favoritedIds={favorites}
        emptyMessage="No results found"
        emptyDescription="Try different search terms or adjust your filters"
      />

      {/* Popular Searches */}
      {!searchQuery.data && (
        <div className="mt-12">
          <h3 className="text-lg font-semibold mb-4">Popular Searches</h3>
          <div className="flex flex-wrap gap-2">
            {popularSearches.map((term) => (
              <button
                key={term}
                onClick={() => handlePopularSearch(term)}
                className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-full text-sm transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}