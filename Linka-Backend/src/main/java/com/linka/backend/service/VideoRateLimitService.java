package com.linka.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.concurrent.TimeUnit;

/**
 * Redis-based Video Rate Limiting Service
 * Implements sliding window rate limiting using Redis specifically for video operations
 */
@Service("videoRateLimitService")
public class VideoRateLimitService {

    private static final Logger logger = LoggerFactory.getLogger(VideoRateLimitService.class);

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    private static final String RATE_LIMIT_PREFIX = "rate_limit:";
    private static final String RATE_LIMIT_SCRIPT = 
        "local key = KEYS[1] " +
        "local window = tonumber(ARGV[1]) " +
        "local limit = tonumber(ARGV[2]) " +
        "local current = redis.call('GET', key) " +
        "if current == false then " +
        "  redis.call('SET', key, 1, 'EX', window) " +
        "  return 1 " +
        "else " +
        "  local count = tonumber(current) " +
        "  if count < limit then " +
        "    return redis.call('INCR', key) " +
        "  else " +
        "    return 0 " +
        "  end " +
        "end";

    /**
     * Check if the request is allowed based on rate limits
     */
    public boolean isAllowed(String identifier, String operation, int limit, int windowSeconds) {
        String key = RATE_LIMIT_PREFIX + operation + ":" + identifier;
        
        try {
            Long result = redisTemplate.execute(
                new DefaultRedisScript<>(RATE_LIMIT_SCRIPT, Long.class),
                Collections.singletonList(key),
                windowSeconds, limit
            );
            
            boolean allowed = result != null && result > 0;
            
            if (!allowed) {
                logger.warn("Rate limit exceeded for {} performing {} (limit: {} per {} seconds)", 
                           identifier, operation, limit, windowSeconds);
            } else {
                logger.debug("Rate limit check passed for {} performing {}", identifier, operation);
            }
            
            return allowed;
            
        } catch (Exception e) {
            logger.error("Error checking rate limit for {}: {}", identifier, e.getMessage(), e);
            // Fail open - allow the request if Redis is down
            return true;
        }
    }

    /**
     * Get current request count for an identifier and operation
     */
    public long getCurrentCount(String identifier, String operation) {
        String key = RATE_LIMIT_PREFIX + operation + ":" + identifier;
        try {
            Object count = redisTemplate.opsForValue().get(key);
            return count != null ? ((Number) count).longValue() : 0L;
        } catch (Exception e) {
            logger.error("Error getting rate limit count for {}: {}", identifier, e.getMessage(), e);
            return 0L;
        }
    }

    /**
     * Get remaining requests for an identifier and operation
     */
    public long getRemainingRequests(String identifier, String operation, int limit) {
        long current = getCurrentCount(identifier, operation);
        return Math.max(0, limit - current);
    }

    /**
     * Reset rate limit for an identifier and operation
     */
    public void resetLimit(String identifier, String operation) {
        String key = RATE_LIMIT_PREFIX + operation + ":" + identifier;
        try {
            redisTemplate.delete(key);
            logger.info("Rate limit reset for {} performing {}", identifier, operation);
        } catch (Exception e) {
            logger.error("Error resetting rate limit for {}: {}", identifier, e.getMessage(), e);
        }
    }

    /**
     * Get time until rate limit resets
     */
    public long getTimeUntilReset(String identifier, String operation) {
        String key = RATE_LIMIT_PREFIX + operation + ":" + identifier;
        try {
            Long ttl = redisTemplate.getExpire(key, TimeUnit.SECONDS);
            return ttl != null ? ttl : 0L;
        } catch (Exception e) {
            logger.error("Error getting rate limit TTL for {}: {}", identifier, e.getMessage(), e);
            return 0L;
        }
    }

    // Predefined rate limit configurations
    public static class RateLimitConfig {
        public static final int VIDEO_UPLOAD_LIMIT = 5; // 5 uploads
        public static final int VIDEO_UPLOAD_WINDOW = 3600; // per hour
        
        public static final int API_REQUEST_LIMIT = 100; // 100 requests
        public static final int API_REQUEST_WINDOW = 60; // per minute
        
        public static final int LOGIN_ATTEMPT_LIMIT = 5; // 5 attempts
        public static final int LOGIN_ATTEMPT_WINDOW = 900; // per 15 minutes
        
        public static final int VIDEO_VIEW_LIMIT = 50; // 50 views
        public static final int VIDEO_VIEW_WINDOW = 60; // per minute
        
        public static final int SEARCH_LIMIT = 20; // 20 searches
        public static final int SEARCH_WINDOW = 60; // per minute
    }

    // Convenience methods for common operations
    public boolean isVideoUploadAllowed(String userId) {
        return isAllowed(userId, "video_upload", 
                        RateLimitConfig.VIDEO_UPLOAD_LIMIT, 
                        RateLimitConfig.VIDEO_UPLOAD_WINDOW);
    }

    public boolean isApiRequestAllowed(String clientId) {
        return isAllowed(clientId, "api_request", 
                        RateLimitConfig.API_REQUEST_LIMIT, 
                        RateLimitConfig.API_REQUEST_WINDOW);
    }

    public boolean isLoginAttemptAllowed(String ipAddress) {
        return isAllowed(ipAddress, "login_attempt", 
                        RateLimitConfig.LOGIN_ATTEMPT_LIMIT, 
                        RateLimitConfig.LOGIN_ATTEMPT_WINDOW);
    }

    public boolean isVideoViewAllowed(String userId) {
        return isAllowed(userId, "video_view", 
                        RateLimitConfig.VIDEO_VIEW_LIMIT, 
                        RateLimitConfig.VIDEO_VIEW_WINDOW);
    }

    public boolean isSearchAllowed(String userId) {
        return isAllowed(userId, "search", 
                        RateLimitConfig.SEARCH_LIMIT, 
                        RateLimitConfig.SEARCH_WINDOW);
    }
}