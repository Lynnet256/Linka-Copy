package com.linka.backend.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.TimeUnit;

/**
 * Redis-based Rate Limiting Service
 * Implements token bucket algorithm for request throttling
 * Supports different rate limits for different endpoints and user types
 */
@Service
@ConditionalOnBean(RedisTemplate.class)
public class RateLimitService {

    private static final Logger logger = LoggerFactory.getLogger(RateLimitService.class);

    // Rate limit key prefixes
    private static final String RATE_LIMIT_PREFIX = "rate_limit:";
    private static final String GLOBAL_RATE_LIMIT_PREFIX = "global_rate_limit:";
    
    @Value("${linka.rate-limiting.enabled:true}")
    private boolean rateLimitingEnabled;

    @Value("${linka.rate-limiting.default.requests-per-minute:60}")
    private int defaultRequestsPerMinute;

    @Value("${linka.rate-limiting.default.burst-capacity:100}")
    private int defaultBurstCapacity;

    @Value("${linka.rate-limiting.global.requests-per-minute:1000}")
    private int globalRequestsPerMinute;

    @Value("${linka.rate-limiting.global.burst-capacity:1500}")
    private int globalBurstCapacity;

    @Value("${linka.rate-limiting.auth.requests-per-minute:10}")
    private int authRequestsPerMinute;

    @Value("${linka.rate-limiting.auth.burst-capacity:15}")
    private int authBurstCapacity;

    private final RedisTemplate<String, Object> redisTemplate;

    @Autowired
    public RateLimitService(RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    /**
     * Check if request is allowed for given key and endpoint
     */
    public RateLimitResult checkRateLimit(String key, String endpoint, int requestsPerMinute, int burstCapacity) {
        if (!rateLimitingEnabled) {
            return RateLimitResult.allowed(0, burstCapacity);
        }

        String rateLimitKey = RATE_LIMIT_PREFIX + endpoint + ":" + key;
        return checkTokenBucketLimit(rateLimitKey, requestsPerMinute, burstCapacity);
    }

    /**
     * Check global rate limit for IP address
     */
    public RateLimitResult checkGlobalRateLimit(String clientIp) {
        if (!rateLimitingEnabled) {
            return RateLimitResult.allowed(0, globalBurstCapacity);
        }

        String globalKey = GLOBAL_RATE_LIMIT_PREFIX + clientIp;
        return checkTokenBucketLimit(globalKey, globalRequestsPerMinute, globalBurstCapacity);
    }

    /**
     * Check authentication endpoint rate limit (stricter limits)
     */
    public RateLimitResult checkAuthRateLimit(String key) {
        if (!rateLimitingEnabled) {
            return RateLimitResult.allowed(0, authBurstCapacity);
        }

        String authKey = RATE_LIMIT_PREFIX + "auth:" + key;
        return checkTokenBucketLimit(authKey, authRequestsPerMinute, authBurstCapacity);
    }

    /**
     * Token bucket rate limiting algorithm
     */
    private RateLimitResult checkTokenBucketLimit(String key, int requestsPerMinute, int burstCapacity) {
        try {
            long now = Instant.now().toEpochMilli();
            long refillPeriod = Duration.ofMinutes(1).toMillis();
            
            // Get current bucket state from Redis
            BucketState bucket = getBucketState(key);
            
            // Calculate tokens to add based on time elapsed
            long timeElapsed = now - bucket.lastRefill;
            long tokensToAdd = (timeElapsed * requestsPerMinute) / refillPeriod;
            
            // Ensure we don't over-refill
            tokensToAdd = Math.min(tokensToAdd, burstCapacity);
            
            // Update bucket state
            long currentTokens = Math.min(bucket.tokens + tokensToAdd, burstCapacity);
            long nextRefillTime = bucket.lastRefill + refillPeriod;
            
            // Check if request can be processed
            boolean allowed = currentTokens > 0;
            long tokensRemaining = allowed ? currentTokens - 1 : currentTokens;
            
            // Calculate time until next token becomes available
            long timeUntilNextToken = 0;
            if (!allowed) {
                timeUntilNextToken = nextRefillTime - now;
            }
            
            // Update bucket state in Redis
            updateBucketState(key, tokensRemaining, now, requestsPerMinute, burstCapacity);
            
            return RateLimitResult.builder()
                    .allowed(allowed)
                    .tokensRemaining(tokensRemaining)
                    .requestsPerMinute(requestsPerMinute)
                    .burstCapacity(burstCapacity)
                    .timeUntilNextToken(timeUntilNextToken)
                    .build();
                    
        } catch (Exception e) {
            logger.error("Rate limit check failed for key: {}", key, e);
            // Fail open - allow request if rate limiting check fails
            return RateLimitResult.allowed(0, burstCapacity);
        }
    }

    /**
     * Get bucket state from Redis
     */
    private BucketState getBucketState(String key) {
        String tokensKey = key + ":tokens";
        String refillKey = key + ":refill";
        
        Object tokensObj = redisTemplate.opsForValue().get(tokensKey);
        Object refillObj = redisTemplate.opsForValue().get(refillKey);
        
        long tokens = tokensObj != null ? ((Number) tokensObj).longValue() : 0;
        long lastRefill = refillObj != null ? ((Number) refillObj).longValue() : Instant.now().toEpochMilli();
        
        return new BucketState(tokens, lastRefill);
    }

    /**
     * Update bucket state in Redis
     */
    private void updateBucketState(String key, long tokens, long lastRefill, int requestsPerMinute, int burstCapacity) {
        String tokensKey = key + ":tokens";
        String refillKey = key + ":refill";
        String rpmKey = key + ":rpm";
        String capacityKey = key + ":capacity";
        
        redisTemplate.opsForValue().set(tokensKey, tokens, 1, TimeUnit.HOURS);
        redisTemplate.opsForValue().set(refillKey, lastRefill, 1, TimeUnit.HOURS);
        redisTemplate.opsForValue().set(rpmKey, requestsPerMinute, 1, TimeUnit.HOURS);
        redisTemplate.opsForValue().set(capacityKey, burstCapacity, 1, TimeUnit.HOURS);
    }

    /**
     * Get current usage statistics for monitoring
     */
    public RateLimitStats getRateLimitStats(String key, String endpoint) {
        String rateLimitKey = RATE_LIMIT_PREFIX + endpoint + ":" + key;
        BucketState bucket = getBucketState(rateLimitKey);
        
        // Get RPM and capacity from Redis
        String rpmKey = rateLimitKey + ":rpm";
        String capacityKey = rateLimitKey + ":capacity";
        
        Object rpmObj = redisTemplate.opsForValue().get(rpmKey);
        Object capacityObj = redisTemplate.opsForValue().get(capacityKey);
        
        int requestsPerMinute = rpmObj != null ? ((Number) rpmObj).intValue() : defaultRequestsPerMinute;
        int burstCapacity = capacityObj != null ? ((Number) capacityObj).intValue() : defaultBurstCapacity;
        
        return RateLimitStats.builder()
                .key(key)
                .endpoint(endpoint)
                .currentTokens(bucket.tokens)
                .requestsPerMinute(requestsPerMinute)
                .burstCapacity(burstCapacity)
                .lastRefill(bucket.lastRefill)
                .build();
    }

    /**
     * Reset rate limit for a specific key (admin function)
     */
    public void resetRateLimit(String key, String endpoint) {
        String rateLimitKey = RATE_LIMIT_PREFIX + endpoint + ":" + key;
        
        // Delete all related keys
        String tokensKey = rateLimitKey + ":tokens";
        String refillKey = rateLimitKey + ":refill";
        String rpmKey = rateLimitKey + ":rpm";
        String capacityKey = rateLimitKey + ":capacity";
        
        redisTemplate.delete(tokensKey);
        redisTemplate.delete(refillKey);
        redisTemplate.delete(rpmKey);
        redisTemplate.delete(capacityKey);
        
        logger.info("Rate limit reset for key: {} on endpoint: {}", key, endpoint);
    }

    /**
     * Reset all rate limits (admin function)
     */
    public void resetAllRateLimits() {
        String pattern = RATE_LIMIT_PREFIX + "*";
        redisTemplate.delete(redisTemplate.keys(pattern));
        logger.info("All rate limits have been reset");
    }

    /**
     * Bucket state data class
     */
    private static class BucketState {
        private final long tokens;
        private final long lastRefill;

        public BucketState(long tokens, long lastRefill) {
            this.tokens = tokens;
            this.lastRefill = lastRefill;
        }
    }

    /**
     * Rate limit result class
     */
    public static class RateLimitResult {
        private final boolean allowed;
        private final long tokensRemaining;
        private final int requestsPerMinute;
        private final int burstCapacity;
        private final long timeUntilNextToken;

        private RateLimitResult(boolean allowed, long tokensRemaining, int requestsPerMinute, 
                              int burstCapacity, long timeUntilNextToken) {
            this.allowed = allowed;
            this.tokensRemaining = tokensRemaining;
            this.requestsPerMinute = requestsPerMinute;
            this.burstCapacity = burstCapacity;
            this.timeUntilNextToken = timeUntilNextToken;
        }

        public static RateLimitResult allowed(long tokensRemaining, int burstCapacity) {
            return new RateLimitResult(true, tokensRemaining, 0, burstCapacity, 0);
        }

        public static Builder builder() {
            return new Builder();
        }

        public boolean isAllowed() { return allowed; }
        public long getTokensRemaining() { return tokensRemaining; }
        public int getRequestsPerMinute() { return requestsPerMinute; }
        public int getBurstCapacity() { return burstCapacity; }
        public long getTimeUntilNextToken() { return timeUntilNextToken; }

        public static class Builder {
            private boolean allowed;
            private long tokensRemaining;
            private int requestsPerMinute;
            private int burstCapacity;
            private long timeUntilNextToken;

            public Builder allowed(boolean allowed) {
                this.allowed = allowed;
                return this;
            }

            public Builder tokensRemaining(long tokensRemaining) {
                this.tokensRemaining = tokensRemaining;
                return this;
            }

            public Builder requestsPerMinute(int requestsPerMinute) {
                this.requestsPerMinute = requestsPerMinute;
                return this;
            }

            public Builder burstCapacity(int burstCapacity) {
                this.burstCapacity = burstCapacity;
                return this;
            }

            public Builder timeUntilNextToken(long timeUntilNextToken) {
                this.timeUntilNextToken = timeUntilNextToken;
                return this;
            }

            public RateLimitResult build() {
                return new RateLimitResult(allowed, tokensRemaining, requestsPerMinute, 
                                         burstCapacity, timeUntilNextToken);
            }
        }
    }

    /**
     * Rate limit statistics class
     */
    public static class RateLimitStats {
        private final String key;
        private final String endpoint;
        private final long currentTokens;
        private final int requestsPerMinute;
        private final int burstCapacity;
        private final long lastRefill;

        private RateLimitStats(String key, String endpoint, long currentTokens, 
                              int requestsPerMinute, int burstCapacity, long lastRefill) {
            this.key = key;
            this.endpoint = endpoint;
            this.currentTokens = currentTokens;
            this.requestsPerMinute = requestsPerMinute;
            this.burstCapacity = burstCapacity;
            this.lastRefill = lastRefill;
        }

        public static Builder builder() {
            return new Builder();
        }

        public String getKey() { return key; }
        public String getEndpoint() { return endpoint; }
        public long getCurrentTokens() { return currentTokens; }
        public int getRequestsPerMinute() { return requestsPerMinute; }
        public int getBurstCapacity() { return burstCapacity; }
        public long getLastRefill() { return lastRefill; }

        public static class Builder {
            private String key;
            private String endpoint;
            private long currentTokens;
            private int requestsPerMinute;
            private int burstCapacity;
            private long lastRefill;

            public Builder key(String key) {
                this.key = key;
                return this;
            }

            public Builder endpoint(String endpoint) {
                this.endpoint = endpoint;
                return this;
            }

            public Builder currentTokens(long currentTokens) {
                this.currentTokens = currentTokens;
                return this;
            }

            public Builder requestsPerMinute(int requestsPerMinute) {
                this.requestsPerMinute = requestsPerMinute;
                return this;
            }

            public Builder burstCapacity(int burstCapacity) {
                this.burstCapacity = burstCapacity;
                return this;
            }

            public Builder lastRefill(long lastRefill) {
                this.lastRefill = lastRefill;
                return this;
            }

            public RateLimitStats build() {
                return new RateLimitStats(key, endpoint, currentTokens, requestsPerMinute, 
                                        burstCapacity, lastRefill);
            }
        }
    }
}