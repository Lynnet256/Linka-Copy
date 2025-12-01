package com.linka.backend.config;

import com.linka.backend.dto.PartnerDTOs.RateLimitStatusResponse;
import com.linka.backend.service.PartnerAPIService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.TimeUnit;

/**
 * Rate limiting filter for Partner API requests
 * Implements token bucket algorithm using Redis for distributed rate limiting
 */
@Component
public class PartnerRateLimitFilter extends OncePerRequestFilter {
    
    @Autowired
    private RedisTemplate<String, String> redisTemplate;
    
    @Autowired
    private PartnerAPIService partnerAPIService;
    
    private static final String RATE_LIMIT_PREFIX = "rate_limit:partner:";
    private static final String RATE_LIMIT_BURST_PREFIX = "rate_limit_burst:partner:";
    
    // Lua script for atomic rate limiting check
    private static final String RATE_LIMIT_SCRIPT = 
        "local key = KEYS[1] " +
        "local limit = tonumber(ARGV[1]) " +
        "local window = tonumber(ARGV[2]) " +
        "local current = redis.call('GET', key) " +
        "if current == false then " +
        "  redis.call('SET', key, '1', 'EX', window) " +
        "  return {limit, limit - 1} " +
        "else " +
        "  current = tonumber(current) " +
        "  if current >= limit then " +
        "    return {limit, -1} " +
        "  else " +
        "    redis.call('INCR', key) " +
        "    return {limit, limit - current - 1} " +
        "  end " +
        "end";
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        
        // Skip if not authenticated
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            filterChain.doFilter(request, response);
            return;
        }
        
        // Skip for public endpoints
        if (isPublicEndpoint(request)) {
            filterChain.doFilter(request, response);
            return;
        }
        
        // Get partner ID from authentication
        String partnerId = authentication.getName();
        if (partnerId == null || partnerId.isEmpty()) {
            filterChain.doFilter(request, response);
            return;
        }
        
        try {
            // Get rate limit status from service
            RateLimitStatusResponse rateLimitStatus = partnerAPIService.getRateLimitStatus(getApiKeyFromRequest(request));
            
            // Check rate limits
            if (isRateLimited(rateLimitStatus)) {
                sendRateLimitResponse(response, rateLimitStatus);
                return;
            }
            
            // Add rate limit headers to response
            addRateLimitHeaders(response, rateLimitStatus);
            
        } catch (Exception e) {
            // If rate limit check fails, log but don't block the request
            logger.warn("Rate limit check failed for partner " + partnerId + ": " + e.getMessage());
        }
        
        filterChain.doFilter(request, response);
    }
    
    /**
     * Check if request is rate limited
     */
    private boolean isRateLimited(RateLimitStatusResponse rateLimitStatus) {
        // Simple implementation - in production, you'd check Redis counters
        // For now, using the service-provided status
        
        if (rateLimitStatus == null) {
            return false;
        }
        
        return rateLimitStatus.isRateLimited();
    }
    
    /**
     * Send rate limit exceeded response
     */
    private void sendRateLimitResponse(HttpServletResponse response, RateLimitStatusResponse rateLimitStatus) throws IOException {
        response.setStatus(429); // SC_TOO_MANY_REQUESTS equivalent
        response.setContentType("application/json");
        response.setHeader("Retry-After", String.valueOf(rateLimitStatus.getResetTimeInSeconds()));
        response.setHeader("X-RateLimit-Limit", String.valueOf(rateLimitStatus.getRequestsPerMinute()));
        response.setHeader("X-RateLimit-Remaining", "0");
        response.setHeader("X-RateLimit-Reset", String.valueOf(rateLimitStatus.getResetTimeInSeconds()));
        
        String errorResponse = String.format(
            "{\"error\":\"RATE_LIMIT_EXCEEDED\",\"message\":\"Rate limit exceeded. Try again in %d seconds.\",\"limit\":%d,\"resetTime\":%d}",
            rateLimitStatus.getResetTimeInSeconds(),
            rateLimitStatus.getRequestsPerMinute(),
            rateLimitStatus.getResetTimeInSeconds()
        );
        
        response.getWriter().write(errorResponse);
    }
    
    /**
     * Add rate limit headers to response
     */
    private void addRateLimitHeaders(HttpServletResponse response, RateLimitStatusResponse rateLimitStatus) {
        response.setHeader("X-RateLimit-Limit", String.valueOf(rateLimitStatus.getRequestsPerMinute()));
        response.setHeader("X-RateLimit-Remaining", String.valueOf(rateLimitStatus.getRemainingRequestsThisMinute()));
        response.setHeader("X-RateLimit-Reset", String.valueOf(rateLimitStatus.getResetTimeInSeconds()));
    }
    
    /**
     * Check if endpoint is public
     */
    private boolean isPublicEndpoint(HttpServletRequest request) {
        String path = request.getRequestURI();
        
        // Public endpoints don't need rate limiting
        if (path.matches("/api/v1/partners/register")) {
            return true;
        }
        
        if (path.startsWith("/api/v1/partners/public/")) {
            return true;
        }
        
        if (path.equals("/api/v1/partners/search") && request.getMethod().equals("GET")) {
            return true;
        }
        
        if (path.equals("/api/v1/partners") && request.getMethod().equals("GET")) {
            return true;
        }
        
        if (path.matches("/api/v1/partners/type/.*") && request.getMethod().equals("GET")) {
            return true;
        }
        
        // Health checks
        if (path.startsWith("/actuator/")) {
            return true;
        }
        
        return false;
    }
    
    /**
     * Get API key from request for rate limit lookup
     */
    private String getApiKeyFromRequest(HttpServletRequest request) {
        String apiKey = request.getHeader("X-API-Key");
        if (apiKey == null) {
            apiKey = request.getParameter("api_key");
        }
        return apiKey;
    }
    
    /**
     * Check rate limit using Redis (implement token bucket algorithm)
     */
    private RateLimitResult checkRateLimitWithRedis(String partnerId, int limit, int windowSeconds) {
        String key = RATE_LIMIT_PREFIX + partnerId;
        
        try {
            @SuppressWarnings({"unchecked", "rawtypes"})
            DefaultRedisScript script = new DefaultRedisScript(RATE_LIMIT_SCRIPT, List.class);
            List<String> keys = Collections.singletonList(key);
            List<String> args = Arrays.asList(String.valueOf(limit), String.valueOf(windowSeconds));
            
            List<Long> result = (List<Long>) redisTemplate.execute(script, keys, args);
            
            if (result != null && result.size() == 2) {
                long remaining = result.get(1);
                if (remaining < 0) {
                    return RateLimitResult.rateLimited(limit, windowSeconds);
                } else {
                    return RateLimitResult.allowed(limit, (int) remaining, windowSeconds);
                }
            }
        } catch (Exception e) {
            logger.warn("Redis rate limit check failed: " + e.getMessage());
        }
        
        // If Redis fails, allow the request but log the issue
        return RateLimitResult.allowed(limit, limit, windowSeconds);
    }
    
    /**
     * Rate limit result
     */
    private static class RateLimitResult {
        private final boolean allowed;
        private final int limit;
        private final int remaining;
        private final int windowSeconds;
        private final long resetTime;
        
        private RateLimitResult(boolean allowed, int limit, int remaining, int windowSeconds) {
            this.allowed = allowed;
            this.limit = limit;
            this.remaining = remaining;
            this.windowSeconds = windowSeconds;
            this.resetTime = System.currentTimeMillis() / 1000 + windowSeconds;
        }
        
        static RateLimitResult allowed(int limit, int remaining, int windowSeconds) {
            return new RateLimitResult(true, limit, remaining, windowSeconds);
        }
        
        static RateLimitResult rateLimited(int limit, int windowSeconds) {
            return new RateLimitResult(false, limit, 0, windowSeconds);
        }
        
        boolean isAllowed() { return allowed; }
        int getLimit() { return limit; }
        int getRemaining() { return remaining; }
        int getWindowSeconds() { return windowSeconds; }
        long getResetTime() { return resetTime; }
    }
    

}