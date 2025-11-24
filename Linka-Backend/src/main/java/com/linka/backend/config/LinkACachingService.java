package com.linka.backend.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.*;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.Properties;
import java.util.concurrent.TimeUnit;
import java.util.logging.Logger;

/**
 * Redis Caching Service for LinkA Platform
 * Implements comprehensive caching strategy for categories, listings, and frequently accessed data
 * Features cache warming, invalidation strategies, and performance optimization
 */
@Service
@EnableCaching
@ConditionalOnBean(RedisTemplate.class)
public class LinkACachingService {

    private static final Logger logger = Logger.getLogger(LinkACachingService.class.getName());

    // Cache names
    private static final String CATEGORIES_CACHE = "categories";
    private static final String CATEGORIES_HIERARCHY_CACHE = "categoriesHierarchy";
    private static final String LISTINGS_CACHE = "listings";
    private static final String LISTING_DETAILS_CACHE = "listingDetails";
    private static final String LISTING_SEARCH_CACHE = "listingSearch";
    private static final String USER_FAVORITES_CACHE = "userFavorites";
    private static final String LISTING_STATS_CACHE = "listingStats";

    // Cache TTL settings (in seconds)
    private static final long CATEGORIES_TTL = 3600; // 1 hour
    private static final long LISTINGS_TTL = 1800; // 30 minutes
    private static final long SEARCH_RESULTS_TTL = 600; // 10 minutes
    private static final long USER_DATA_TTL = 7200; // 2 hours

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    @Autowired
    private CacheManager cacheManager;

    // ==================== CATEGORIES CACHING ====================

    /**
     * Cache categories with hierarchical structure
     */
    @Cacheable(value = CATEGORIES_CACHE, key = "'all'", condition = "#root.cachingEnabled")
    public List<?> getAllCategories() {
        logger.info("Cache miss: Loading all categories from database");
        // This would typically load from your category repository
        return fetchCategoriesFromDatabase();
    }

    /**
     * Cache category hierarchy for faster navigation
     */
    @Cacheable(value = CATEGORIES_HIERARCHY_CACHE, key = "'hierarchy'", condition = "#root.cachingEnabled")
    public Object getCategoryHierarchy() {
        logger.info("Cache miss: Loading category hierarchy from database");
        return fetchCategoryHierarchyFromDatabase();
    }

    /**
     * Cache individual category by ID
     */
    @Cacheable(value = CATEGORIES_CACHE, key = "'category:' + #categoryId", condition = "#root.cachingEnabled")
    public Object getCategoryById(String categoryId) {
        logger.info("Cache miss: Loading category " + categoryId + " from database");
        return fetchCategoryFromDatabase(categoryId);
    }

    /**
     * Evict category cache when updated
     */
    @CacheEvict(value = {CATEGORIES_CACHE, CATEGORIES_HIERARCHY_CACHE}, allEntries = true)
    public void evictCategoryCache() {
        logger.info("Category cache evicted");
    }

    // ==================== LISTINGS CACHING ====================

    /**
     * Cache listings by category
     */
    @Cacheable(
        value = LISTINGS_CACHE, 
        key = "'category:' + #categoryId + ':page:' + #page + ':size:' + #size",
        condition = "#root.cachingEnabled"
    )
    public List<?> getListingsByCategory(String categoryId, int page, int size) {
        logger.info("Cache miss: Loading listings for category " + categoryId + " page " + page);
        return fetchListingsByCategoryFromDatabase(categoryId, page, size);
    }

    /**
     * Cache listing details
     */
    @Cacheable(
        value = LISTING_DETAILS_CACHE, 
        key = "'details:' + #listingId",
        condition = "#root.cachingEnabled"
    )
    public Object getListingDetails(String listingId) {
        logger.info("Cache miss: Loading listing details for " + listingId);
        return fetchListingDetailsFromDatabase(listingId);
    }

    /**
     * Cache search results
     */
    @Cacheable(
        value = LISTING_SEARCH_CACHE,
        key = "'search:' + T(java.util.Objects).hash(#query, #categoryId, #city, #minPrice, #maxPrice) + ':page:' + #page",
        condition = "#root.cachingEnabled"
    )
    public List<?> searchListings(String query, String categoryId, String city, 
                                 Double minPrice, Double maxPrice, int page) {
        logger.info("Cache miss: Performing search with query: " + query);
        return performSearch(query, categoryId, city, minPrice, maxPrice, page);
    }

    /**
     * Cache user's favorite listings
     */
    @Cacheable(
        value = USER_FAVORITES_CACHE,
        key = "'user:' + #userId",
        condition = "#root.cachingEnabled"
    )
    public List<?> getUserFavorites(String userId) {
        logger.info("Cache miss: Loading favorites for user " + userId);
        return fetchUserFavoritesFromDatabase(userId);
    }

    /**
     * Cache listing statistics
     */
    @Cacheable(
        value = LISTING_STATS_CACHE,
        key = "'stats:' + #listingId",
        condition = "#root.cachingEnabled"
    )
    public Object getListingStats(String listingId) {
        logger.info("Cache miss: Loading stats for listing " + listingId);
        return fetchListingStatsFromDatabase(listingId);
    }

    // ==================== CACHE INVALIDATION ====================

    /**
     * Evict listing cache when listing is updated
     */
    @CacheEvict(value = {LISTINGS_CACHE, LISTING_DETAILS_CACHE, LISTING_SEARCH_CACHE}, allEntries = true)
    public void evictListingCache() {
        logger.info("Listing cache evicted");
    }

    /**
     * Evict user favorites cache
     */
    @CacheEvict(value = USER_FAVORITES_CACHE, key = "'user:' + #userId")
    public void evictUserFavoritesCache(String userId) {
        logger.info("User favorites cache evicted for user: " + userId);
    }

    /**
     * Evict listing stats cache
     */
    @CacheEvict(value = LISTING_STATS_CACHE, key = "'stats:' + #listingId")
    public void evictListingStatsCache(String listingId) {
        logger.info("Listing stats cache evicted for listing: " + listingId);
    }

    // ==================== CACHE WARMING ====================

    /**
     * Warm up critical caches on application startup
     */
    public void warmUpCaches() {
        logger.info("Starting cache warming...");
        
        try {
            // Warm up categories cache
            getAllCategories();
            getCategoryHierarchy();
            
            logger.info("Cache warming completed successfully");
        } catch (Exception e) {
            logger.warning("Cache warming failed: " + e.getMessage());
        }
    }

    /**
     * Warm up search-related caches with popular queries
     */
    public void warmUpSearchCaches() {
        List<String> popularQueries = List.of("car", "phone", "house", "computer", "bike");
        
        for (String query : popularQueries) {
            try {
                searchListings(query, null, null, null, null, 1);
                Thread.sleep(100); // Small delay to avoid overwhelming the system
            } catch (Exception e) {
                logger.warning("Failed to warm search cache for query: " + query);
            }
        }
    }

    // ==================== CACHE STATISTICS ====================

    /**
     * Get cache hit/miss statistics
     */
    public Map<String, Object> getCacheStatistics() {
        Map<String, Object> stats = new HashMap<>();
        
        try {
            // Redis info for cache statistics
            Properties redisInfo = redisTemplate.getConnectionFactory()
                .getConnection()
                .info("stats");
            
            stats.put("redis_connected_clients", redisInfo.getProperty("connected_clients"));
            stats.put("redis_total_commands_processed", redisInfo.getProperty("total_commands_processed"));
            stats.put("redis_keyspace_hits", redisInfo.getProperty("keyspace_hits"));
            stats.put("redis_keyspace_misses", redisInfo.getProperty("keyspace_misses"));
            
            // Calculate hit ratio
            long hits = Long.parseLong(redisInfo.getProperty("keyspace_hits", "0"));
            long misses = Long.parseLong(redisInfo.getProperty("keyspace_misses", "0"));
            double hitRatio = (hits + misses) > 0 ? (double) hits / (hits + misses) : 0.0;
            
            stats.put("cache_hit_ratio", String.format("%.2f%%", hitRatio * 100));
            
        } catch (Exception e) {
            logger.warning("Failed to retrieve cache statistics: " + e.getMessage());
            stats.put("error", e.getMessage());
        }
        
        return stats;
    }

    /**
     * Clear all application caches
     */
    @CacheEvict(value = {CATEGORIES_CACHE, CATEGORIES_HIERARCHY_CACHE, LISTINGS_CACHE, 
                        LISTING_DETAILS_CACHE, LISTING_SEARCH_CACHE, USER_FAVORITES_CACHE, 
                        LISTING_STATS_CACHE}, allEntries = true)
    public void clearAllCaches() {
        logger.info("All application caches cleared");
    }

    // ==================== PLACEHOLDER METHODS ====================
    // These would be implemented with actual database calls

    private List<?> fetchCategoriesFromDatabase() {
        // Implementation would fetch from CategoryRepository
        return List.of();
    }

    private Object fetchCategoryHierarchyFromDatabase() {
        // Implementation would build category tree from database
        return Map.of();
    }

    private Object fetchCategoryFromDatabase(String categoryId) {
        // Implementation would fetch category by ID
        return Map.of();
    }

    private List<?> fetchListingsByCategoryFromDatabase(String categoryId, int page, int size) {
        // Implementation would fetch listings from ListingRepository with pagination
        return List.of();
    }

    private Object fetchListingDetailsFromDatabase(String listingId) {
        // Implementation would fetch full listing details
        return Map.of();
    }

    private List<?> performSearch(String query, String categoryId, String city, 
                                 Double minPrice, Double maxPrice, int page) {
        // Implementation would perform full-text search
        return List.of();
    }

    private List<?> fetchUserFavoritesFromDatabase(String userId) {
        // Implementation would fetch user's favorite listings
        return List.of();
    }

    private Object fetchListingStatsFromDatabase(String listingId) {
        // Implementation would calculate listing statistics
        return Map.of();
    }
}