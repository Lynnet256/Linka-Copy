package com.linka.backend.config;

import com.linka.backend.dto.PartnerDTOs.PartnerResponse;
import com.linka.backend.service.PartnerAPIService;
import com.linka.backend.entity.PartnerAPIKey;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Authentication filter for Partner API Key authentication
 * Validates API keys from X-API-Key header and sets up Spring Security context
 */
@Component
public class PartnerApiKeyAuthenticationFilter extends OncePerRequestFilter {
    
    private static final String API_KEY_HEADER = "X-API-Key";
    private static final String PARTNER_ID_HEADER = "X-Partner-ID";
    
    @Autowired
    private PartnerAPIService partnerAPIService;
    
    public PartnerApiKeyAuthenticationFilter(PartnerAPIService partnerAPIService) {
        this.partnerAPIService = partnerAPIService;
    }
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        
        // Skip if already authenticated (e.g., JWT token)
        if (SecurityContextHolder.getContext().getAuthentication() != null) {
            filterChain.doFilter(request, response);
            return;
        }
        
        // Skip authentication for public endpoints
        if (isPublicEndpoint(request)) {
            filterChain.doFilter(request, response);
            return;
        }
        
        // Try to authenticate using API key
        String apiKey = getApiKeyFromRequest(request);
        
        if (apiKey != null) {
            try {
                // Validate API key and get partner information
                PartnerResponse partner = partnerAPIService.validateApiKey(apiKey);
                
                // Create authentication token with partner information
                List<SimpleGrantedAuthority> authorities = createAuthorities(partner);
                
                UsernamePasswordAuthenticationToken authentication = 
                    new UsernamePasswordAuthenticationToken(
                        partner.getId().toString(), // Use partner ID as username
                        apiKey,
                        authorities
                    );
                
                // Set additional details
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                
                // Set partner information in request attributes for later use
                request.setAttribute("authenticatedPartner", partner);
                request.setAttribute("apiKey", apiKey);
                
                // Set authentication in security context
                SecurityContextHolder.getContext().setAuthentication(authentication);
                
                // Add response headers
                response.setHeader("X-Partner-ID", partner.getId().toString());
                response.setHeader("X-Business-Name", partner.getBusinessName());
                
                // Record API usage
                partnerAPIService.recordApiKeyUsage(
                    apiKey, 
                    request.getRequestURI(), 
                    request.getMethod(),
                    getClientIPAddress(request)
                );
                
            } catch (Exception e) {
                // Invalid API key - continue filter chain without authentication
                // This allows other authentication methods to be tried
                logger.warn("Invalid API key provided: " + e.getMessage());
            }
        }
        
        filterChain.doFilter(request, response);
    }
    
    /**
     * Check if the endpoint is public (doesn't require authentication)
     */
    private boolean isPublicEndpoint(HttpServletRequest request) {
        String path = request.getRequestURI();
        
        // Public registration endpoint
        if (path.matches("/api/v1/partners/register")) {
            return true;
        }
        
        // Public profile and rate limit endpoints
        if (path.startsWith("/api/v1/partners/public/")) {
            return true;
        }
        
        // Public search and listing endpoints (read-only)
        if (path.equals("/api/v1/partners/search") && request.getMethod().equals("GET")) {
            return true;
        }
        
        if (path.equals("/api/v1/partners") && request.getMethod().equals("GET")) {
            return true;
        }
        
        // Type-based listing endpoints (read-only)
        if (path.matches("/api/v1/partners/type/.*") && request.getMethod().equals("GET")) {
            return true;
        }
        
        // Health check endpoints
        if (path.startsWith("/actuator/")) {
            return true;
        }
        
        // Static resources and error pages
        if (path.startsWith("/static/") || path.startsWith("/error") || path.startsWith("/favicon")) {
            return true;
        }
        
        return false;
    }
    
    /**
     * Extract API key from request headers
     */
    private String getApiKeyFromRequest(HttpServletRequest request) {
        // Check X-API-Key header
        String apiKey = request.getHeader(API_KEY_HEADER);
        
        // If not in header, check query parameter (for GET requests)
        if (apiKey == null && request.getMethod().equals("GET")) {
            apiKey = request.getParameter("api_key");
        }
        
        return apiKey;
    }
    
    /**
     * Create authorities based on partner information
     */
    private List<SimpleGrantedAuthority> createAuthorities(PartnerResponse partner) {
        List<SimpleGrantedAuthority> authorities = new java.util.ArrayList<>();
        
        // Basic partner authority
        authorities.add(new SimpleGrantedAuthority("ROLE_PARTNER"));
        
        // Partner-specific authority
        authorities.add(new SimpleGrantedAuthority("ROLE_PARTNER_" + partner.getId()));
        
        // Business type specific authorities
        authorities.add(new SimpleGrantedAuthority("ROLE_" + partner.getBusinessType().name()));
        
        // Status-based authorities
        if (partner.getStatus() != null) {
            authorities.add(new SimpleGrantedAuthority("ROLE_PARTNER_" + partner.getStatus().name()));
        }
        
        // Subscription tier authorities
        if (partner.getSubscriptionTier() != null) {
            authorities.add(new SimpleGrantedAuthority("ROLE_TIER_" + partner.getSubscriptionTier().name()));
        }
        
        // API version authority
        if (partner.getApiVersion() != null) {
            authorities.add(new SimpleGrantedAuthority("ROLE_API_" + partner.getApiVersion()));
        }
        
        // Admin role if this is an admin partner (you might want to add this field to PartnerResponse)
        // if (partner.isAdmin()) {
        //     authorities.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
        // }
        
        return authorities;
    }
    
    /**
     * Get client IP address from request
     * Handles proxy/load balancer scenarios
     */
    private String getClientIPAddress(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty() && !"unknown".equalsIgnoreCase(xForwardedFor)) {
            return xForwardedFor.split(",")[0].trim();
        }
        
        String xRealIp = request.getHeader("X-Real-IP");
        if (xRealIp != null && !xRealIp.isEmpty() && !"unknown".equalsIgnoreCase(xRealIp)) {
            return xRealIp;
        }
        
        return request.getRemoteAddr();
    }
    
    /**
     * Check if the request should be processed by this filter
     */
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) throws ServletException {
        String path = request.getRequestURI();
        
        // Don't filter non-partner API paths
        if (!path.startsWith("/api/v1/partners/")) {
            return true;
        }
        
        // Don't filter if no API key is present and it's not a public endpoint
        String apiKey = getApiKeyFromRequest(request);
        if (apiKey == null && !isPublicEndpoint(request)) {
            return true; // Let the filter run but it will find no API key
        }
        
        return false;
    }
}