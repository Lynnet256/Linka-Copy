import { categoryService, Category } from './categoryService';

// Enhanced category service with enterprise-level error handling
export class EnhancedCategoryService {
  private static instance: EnhancedCategoryService;
  private cache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map();
  private readonly DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes
  private readonly RETRY_ATTEMPTS = 3;
  private readonly RETRY_DELAY = 1000; // 1 second

  static getInstance(): EnhancedCategoryService {
    if (!EnhancedCategoryService.instance) {
      EnhancedCategoryService.instance = new EnhancedCategoryService();
    }
    return EnhancedCategoryService.instance;
  }

  // Cache management
  private setCache(key: string, data: any, ttl: number = this.DEFAULT_TTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  private getCache(key: string): any | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    const isExpired = Date.now() - cached.timestamp > cached.ttl;
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  // Retry mechanism for API calls
  private async retryApiCall<T>(
    apiCall: () => Promise<T>,
    retryCount: number = 0
  ): Promise<T> {
    try {
      return await apiCall();
    } catch (error) {
      if (retryCount < this.RETRY_ATTEMPTS) {
        console.warn(`API call failed, retrying... (${retryCount + 1}/${this.RETRY_ATTEMPTS})`);
        await new Promise(resolve => setTimeout(resolve, this.RETRY_DELAY * (retryCount + 1)));
        return this.retryApiCall(apiCall, retryCount + 1);
      }
      throw error;
    }
  }

  // Enhanced error classification
  private classifyError(error: any): {
    type: 'NETWORK' | 'SERVER' | 'AUTH' | 'UNKNOWN';
    message: string;
    retryable: boolean;
  } {
    if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
      return {
        type: 'NETWORK',
        message: 'Network connection failed. Please check your internet connection.',
        retryable: true
      };
    }

    if (error.response?.status === 401) {
      return {
        type: 'AUTH',
        message: 'Authentication failed. Please log in again.',
        retryable: false
      };
    }

    if (error.response?.status >= 500) {
      return {
        type: 'SERVER',
        message: 'Server error occurred. Please try again later.',
        retryable: true
      };
    }

    if (error.response?.status === 404) {
      return {
        type: 'UNKNOWN',
        message: 'Categories not found.',
        retryable: false
      };
    }

    return {
      type: 'UNKNOWN',
      message: 'An unexpected error occurred.',
      retryable: true
    };
  }

  // Fallback categories for when API fails
  private getFallbackCategories(): Category[] {
    return [
      {
        id: 1,
        name: 'Electronics',
        slug: 'electronics',
        description: 'Phones, computers, tablets, and gadgets',
        isActive: true,
        isFeatured: true,
        itemCount: 0,
        sortOrder: 1,
        emojiSymbol: '💻',
        colorCode: '#3B82F6',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 2,
        name: 'Home & Garden',
        slug: 'home-garden',
        description: 'Furniture, appliances, and garden supplies',
        isActive: true,
        isFeatured: true,
        itemCount: 0,
        sortOrder: 2,
        emojiSymbol: '🪑',
        colorCode: '#10B981',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 3,
        name: 'Fashion & Clothing',
        slug: 'fashion-clothing',
        description: 'Clothes, shoes, and accessories',
        isActive: true,
        isFeatured: true,
        itemCount: 0,
        sortOrder: 3,
        emojiSymbol: '👕',
        colorCode: '#F59E0B',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 4,
        name: 'Vehicles',
        slug: 'vehicles',
        description: 'Cars, motorcycles, and vehicle parts',
        isActive: true,
        isFeatured: true,
        itemCount: 0,
        sortOrder: 4,
        emojiSymbol: '🚗',
        colorCode: '#EF4444',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 5,
        name: 'Sports & Recreation',
        slug: 'sports-recreation',
        description: 'Sports equipment and outdoor gear',
        isActive: true,
        isFeatured: true,
        itemCount: 0,
        sortOrder: 5,
        emojiSymbol: '⚽',
        colorCode: '#8B5CF6',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 6,
        name: 'Books & Media',
        slug: 'books-media',
        description: 'Books, music, movies, and educational materials',
        isActive: true,
        isFeatured: true,
        itemCount: 0,
        sortOrder: 6,
        emojiSymbol: '📚',
        colorCode: '#06B6D4',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 7,
        name: 'Health & Beauty',
        slug: 'health-beauty',
        description: 'Beauty products, health items, and personal care',
        isActive: true,
        isFeatured: true,
        itemCount: 0,
        sortOrder: 7,
        emojiSymbol: '💄',
        colorCode: '#EC4899',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 8,
        name: 'Jobs & Services',
        slug: 'jobs-services',
        description: 'Employment opportunities and professional services',
        isActive: true,
        isFeatured: true,
        itemCount: 0,
        sortOrder: 8,
        emojiSymbol: '💼',
        colorCode: '#6366F1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
  }

  // Enhanced get active categories with comprehensive error handling
  async getActiveCategories(options?: {
    useCache?: boolean;
    fallback?: boolean;
    timeout?: number;
  }): Promise<{ categories: Category[]; source: 'api' | 'cache' | 'fallback'; error?: any }> {
    const { useCache = true, fallback = true, timeout = 10000 } = options || {};
    const cacheKey = 'activeCategories';

    try {
      // Check cache first
      if (useCache) {
        const cached = this.getCache(cacheKey);
        if (cached) {
          return { categories: cached, source: 'cache' };
        }
      }

      // Try API call with timeout
      const categories = await Promise.race([
        this.retryApiCall(() => categoryService.getActiveCategories()),
        new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout')), timeout)
        )
      ]);

      // Cache the result
      if (useCache) {
        this.setCache(cacheKey, categories);
      }

      return { categories, source: 'api' };

    } catch (error) {
      console.error('Failed to fetch categories:', error);
      const errorInfo = this.classifyError(error);

      // Try fallback categories if enabled
      if (fallback) {
        console.warn('Using fallback categories due to API failure');
        const fallbackCategories = this.getFallbackCategories();
        return { 
          categories: fallbackCategories, 
          source: 'fallback', 
          error: { ...errorInfo, originalError: error } 
        };
      }

      throw { ...errorInfo, originalError: error };
    }
  }

  // Enhanced get popular categories
  async getPopularCategories(limit: number = 8): Promise<{ categories: Category[]; source: 'api' | 'cache' | 'fallback'; error?: any }> {
    const cacheKey = `popularCategories_${limit}`;

    try {
      // Check cache first
      const cached = this.getCache(cacheKey);
      if (cached) {
        return { categories: cached, source: 'cache' };
      }

      // Try API call
      const categories = await this.retryApiCall(() => categoryService.getPopularCategories(limit));

      // Cache the result
      this.setCache(cacheKey, categories);

      return { categories, source: 'api' };

    } catch (error) {
      console.error('Failed to fetch popular categories:', error);
      
      // Return filtered fallback categories
      const fallbackCategories = this.getFallbackCategories().slice(0, limit);
      return { 
        categories: fallbackCategories, 
        source: 'fallback', 
        error 
      };
    }
  }

  // Enhanced get featured categories
  async getFeaturedCategories(): Promise<{ categories: Category[]; source: 'api' | 'cache' | 'fallback'; error?: any }> {
    const cacheKey = 'featuredCategories';

    try {
      // Check cache first
      const cached = this.getCache(cacheKey);
      if (cached) {
        return { categories: cached, source: 'cache' };
      }

      // Try API call
      const categories = await this.retryApiCall(() => categoryService.getFeaturedCategories());

      // Cache the result
      this.setCache(cacheKey, categories);

      return { categories, source: 'api' };

    } catch (error) {
      console.error('Failed to fetch featured categories:', error);
      
      // Return filtered fallback categories (first 6 as featured)
      const featuredFallback = this.getFallbackCategories().slice(0, 6);
      return { 
        categories: featuredFallback, 
        source: 'fallback', 
        error 
      };
    }
  }

  // Clear cache
  clearCache(pattern?: string): void {
    if (pattern) {
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      }
    } else {
      this.cache.clear();
    }
  }

  // Get cache stats
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}

// Export singleton instance
export const enhancedCategoryService = EnhancedCategoryService.getInstance();