import apiClient from './api';

// Types
export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parentCategoryId?: number;
  isActive: boolean;
  isFeatured: boolean;
  itemCount: number;
  sortOrder: number;
  colorCode?: string;
  emojiSymbol?: string;
  gradientClass?: string;
  iconName?: string;
  metaTitle?: string;
  metaDescription?: string;
  seoKeywords?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  currentPage: number;
  totalPages: number;
  totalElements: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

// Categories API endpoints
export const categoryService = {
  // Get all categories with pagination and search
  async getAllCategories(params?: {
    page?: number;
    size?: number;
    search?: string;
  }): Promise<PaginatedResponse<Category>> {
    const response = await apiClient.get('/categories', { params });
    return response.data;
  },

  // Get active categories (no pagination)
  async getActiveCategories(): Promise<Category[]> {
    const response = await apiClient.get('/categories/active');
    return response.data;
  },

  // Get featured categories
  async getFeaturedCategories(): Promise<Category[]> {
    const response = await apiClient.get('/categories/featured');
    return response.data;
  },

  // Get popular categories with limit
  async getPopularCategories(limit: number = 10): Promise<Category[]> {
    const response = await apiClient.get('/categories/popular', {
      params: { limit },
    });
    return response.data;
  },

  // Get parent categories (categories without parent)
  async getParentCategories(): Promise<Category[]> {
    const response = await apiClient.get('/categories/parents');
    return response.data;
  },

  // Get subcategories for a specific category
  async getSubcategories(categoryId: number): Promise<Category[]> {
    const response = await apiClient.get(`/categories/${categoryId}/subcategories`);
    return response.data;
  },

  // Get category by slug
  async getCategoryBySlug(slug: string): Promise<Category> {
    const response = await apiClient.get(`/categories/${slug}`);
    return response.data;
  },

  // Get category by ID
  async getCategoryById(id: number): Promise<Category> {
    const response = await apiClient.get(`/categories/${id}`);
    return response.data;
  },

  // Get categories with items
  async getCategoriesWithItems(limit: number = 20): Promise<Category[]> {
    const response = await apiClient.get('/categories/with-items', {
      params: { limit },
    });
    return response.data;
  },

  // Search categories
  async searchCategories(
    searchTerm: string,
    page: number = 0,
    size: number = 20
  ): Promise<PaginatedResponse<Category>> {
    const response = await apiClient.get('/categories/search', {
      params: {
        search: searchTerm,
        page,
        size,
      },
    });
    return response.data;
  },
};