import apiClient from './api';
import { PaginatedResponse } from './categoryService';

// Types
export interface Listing {
  id: number;
  title: string;
  description?: string;
  price: number;
  originalPrice?: number;
  categoryId: number;
  category?: {
    id: number;
    name: string;
    slug: string;
  };
  sellerId: number;
  seller?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  listingType: 'SELL' | 'BUY' | 'RENT' | 'SERVICE' | 'JOB' | 'EVENT';
  conditionType: 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR' | 'POOR' | 'REFURBISHED';
  status: 'ACTIVE' | 'DRAFT' | 'PENDING_APPROVAL' | 'PAUSED' | 'SOLD' | 'EXPIRED' | 'ARCHIVED' | 'DELETED' | 'REJECTED';
  
  // Location
  location?: string;
  city?: string;
  district?: string;
  latitude?: number;
  longitude?: number;

  // Product details
  brand?: string;
  model?: string;
  color?: string;
  size?: string;
  material?: string;
  dimensions?: string;
  weightKg?: number;
  sku?: string;
  barcode?: string;

  // Inventory
  quantityAvailable?: number;
  minOrderQuantity?: number;

  // Offer settings
  negotiable: boolean;
  allowOffers: boolean;
  minimumOffer?: number;
  autoApproveOffers: boolean;

  // Images
  mainImage?: string;
  imageUrls?: string[];
  featuredImageIndex: number;

  // SEO
  seoTitle?: string;
  seoDescription?: string;
  tags?: string;

  // Dates
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  expiresAt?: string;
  featuredUntil?: string;
  premiumUntil?: string;
  archivedAt?: string;

  // Stats
  viewCount: number;
  favoriteCount: number;
  contactCount: number;
}

export interface ListingCreateRequest {
  title: string;
  description?: string;
  price: number;
  originalPrice?: number;
  categoryId: number;
  listingType: 'SELL' | 'BUY' | 'RENT' | 'SERVICE' | 'JOB' | 'EVENT';
  conditionType: 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR' | 'POOR' | 'REFURBISHED';
  location?: string;
  city?: string;
  district?: string;
  latitude?: number;
  longitude?: number;
  brand?: string;
  model?: string;
  color?: string;
  size?: string;
  material?: string;
  dimensions?: string;
  weightKg?: number;
  sku?: string;
  barcode?: string;
  quantityAvailable?: number;
  minOrderQuantity?: number;
  negotiable: boolean;
  allowOffers: boolean;
  minimumOffer?: number;
  autoApproveOffers: boolean;
  featuredImageIndex: number;
  seoTitle?: string;
  seoDescription?: string;
  tags?: string;
  expiresAt?: string;
}

export interface ListingSearchParams {
  page?: number;
  size?: number;
  search?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  listingType?: 'SELL' | 'BUY' | 'RENT' | 'SERVICE' | 'JOB' | 'EVENT';
  conditionType?: 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR' | 'POOR' | 'REFURBISHED';
}

// Listings API endpoints
export const listingService = {
  // Get all listings with pagination and sorting
  async getAllListings(params?: ListingSearchParams): Promise<PaginatedResponse<Listing>> {
    const response = await apiClient.get('/listings', { params });
    return response.data;
  },

  // Search listings
  async searchListings(
    searchTerm: string,
    page: number = 0,
    size: number = 20
  ): Promise<PaginatedResponse<Listing>> {
    const response = await apiClient.get('/listings/search', {
      params: { search: searchTerm, page, size },
    });
    return response.data;
  },

  // Get featured listings
  async getFeaturedListings(): Promise<Listing[]> {
    const response = await apiClient.get('/listings/featured');
    return response.data;
  },

  // Get latest listings
  async getLatestListings(limit: number = 10): Promise<Listing[]> {
    const response = await apiClient.get('/listings/latest', {
      params: { limit },
    });
    return response.data;
  },

  // Get trending listings
  async getTrendingListings(): Promise<Listing[]> {
    const response = await apiClient.get('/listings/trending');
    return response.data;
  },

  // Get popular listings
  async getPopularListings(limit: number = 10): Promise<Listing[]> {
    const response = await apiClient.get('/listings/popular', {
      params: { limit },
    });
    return response.data;
  },

  // Get listings by category
  async getListingsByCategory(
    categoryId: number,
    page: number = 0,
    size: number = 20
  ): Promise<PaginatedResponse<Listing>> {
    const response = await apiClient.get(`/listings/category/${categoryId}`, {
      params: { page, size },
    });
    return response.data;
  },

  // Get listings by price range
  async getListingsByPriceRange(
    minPrice: number,
    maxPrice: number,
    page: number = 0,
    size: number = 20
  ): Promise<PaginatedResponse<Listing>> {
    const response = await apiClient.get('/listings/price-range', {
      params: { minPrice, maxPrice, page, size },
    });
    return response.data;
  },

  // Get listings by location
  async getListingsByLocation(
    location: string,
    page: number = 0,
    size: number = 20
  ): Promise<PaginatedResponse<Listing>> {
    const response = await apiClient.get('/listings/location', {
      params: { location, page, size },
    });
    return response.data;
  },

  // Get listings by user
  async getListingsByUser(
    userId: number,
    page: number = 0,
    size: number = 20
  ): Promise<PaginatedResponse<Listing>> {
    const response = await apiClient.get(`/listings/user/${userId}`, {
      params: { page, size },
    });
    return response.data;
  },

  // Get single listing
  async getListingById(id: number): Promise<Listing> {
    const response = await apiClient.get(`/listings/${id}`);
    return response.data;
  },

  // Create listing with images
  async createListing(data: ListingCreateRequest, images?: File[]): Promise<Listing> {
    const formData = new FormData();
    formData.append('data', JSON.stringify(data));
    
    if (images && images.length > 0) {
      images.forEach((image, index) => {
        formData.append('images', image);
      });
    }

    const response = await apiClient.post('/listings', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.listing;
  },

  // Toggle favorite
  async toggleFavorite(listingId: number): Promise<{ message: string; favoriteCount: number }> {
    const response = await apiClient.post(`/listings/${listingId}/favorite`);
    return response.data;
  },

  // Increment contact count
  async incrementContactCount(listingId: number): Promise<{ message: string; contactCount: number }> {
    const response = await apiClient.post(`/listings/${listingId}/contact`);
    return response.data;
  },
};