package com.linka.backend.config;

import com.linka.backend.service.PartnerAPIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

/**
 * Security configuration for B2B Partner API endpoints
 * Handles API key authentication, rate limiting, and partner-specific security rules
 */
@Configuration
@EnableWebSecurity
public class PartnerSecurityConfig {
    
    private final PartnerAPIService partnerAPIService;
    
    // PartnerApiKeyAuthenticationFilter is autowired via constructor to avoid circular dependency
    private final PartnerApiKeyAuthenticationFilter partnerApiKeyAuthenticationFilter;
    
    public PartnerSecurityConfig(PartnerApiKeyAuthenticationFilter partnerApiKeyAuthenticationFilter, PartnerAPIService partnerAPIService) {
        this.partnerApiKeyAuthenticationFilter = partnerApiKeyAuthenticationFilter;
        this.partnerAPIService = partnerAPIService;
    }
    
    /**
     * Configure security filter chain for B2B APIs
     */
    @Bean
    public SecurityFilterChain partnerFilterChain(HttpSecurity http) throws Exception {
        http
            .securityMatcher("/api/v1/partners/**")
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(authz -> authz
                // Public endpoints (no authentication required)
                .requestMatchers("/api/v1/partners/register").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/partners/public/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/partners/public/rate-limit").permitAll()
                
                // Admin-only endpoints (require JWT authentication)
                .requestMatchers("/api/v1/partners/**/verify").hasRole("ADMIN")
                .requestMatchers("/api/v1/partners/**/status").hasRole("ADMIN")
                .requestMatchers("/api/v1/partners/statistics").hasRole("ADMIN")
                
                // Partner-owned resources (require API key authentication)
                .requestMatchers(HttpMethod.GET, "/api/v1/partners/{partnerId}/**").access((authentication, context) -> {
                    // Check if the authenticated partner ID matches the requested partner ID
                    String requestedPartnerId = context.getRequest().getRequestURI().split("/")[4];
                    String authenticatedPartnerId = authentication.get().getName();
                    return new org.springframework.security.authorization.AuthorizationDecision(
                        authenticatedPartnerId.equals(requestedPartnerId) || 
                        authentication.get().getAuthorities().stream()
                            .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN"))
                    );
                })
                .requestMatchers(HttpMethod.POST, "/api/v1/partners/{partnerId}/**").access((authentication, context) -> {
                    String requestedPartnerId = context.getRequest().getRequestURI().split("/")[4];
                    String authenticatedPartnerId = authentication.get().getName();
                    return new org.springframework.security.authorization.AuthorizationDecision(
                        authenticatedPartnerId.equals(requestedPartnerId) || 
                        authentication.get().getAuthorities().stream()
                            .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN"))
                    );
                })
                .requestMatchers(HttpMethod.PUT, "/api/v1/partners/{partnerId}/**").access((authentication, context) -> {
                    String requestedPartnerId = context.getRequest().getRequestURI().split("/")[4];
                    String authenticatedPartnerId = authentication.get().getName();
                    return new org.springframework.security.authorization.AuthorizationDecision(
                        authenticatedPartnerId.equals(requestedPartnerId) || 
                        authentication.get().getAuthorities().stream()
                            .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN"))
                    );
                })
                .requestMatchers(HttpMethod.DELETE, "/api/v1/partners/{partnerId}/**").access((authentication, context) -> {
                    String requestedPartnerId = context.getRequest().getRequestURI().split("/")[4];
                    String authenticatedPartnerId = authentication.get().getName();
                    return new org.springframework.security.authorization.AuthorizationDecision(
                        authenticatedPartnerId.equals(requestedPartnerId) || 
                        authentication.get().getAuthorities().stream()
                            .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN"))
                    );
                })
                
                // Search and listing endpoints (require API key)
                .requestMatchers(HttpMethod.GET, "/api/v1/partners/search").permitAll() // Search is public
                .requestMatchers(HttpMethod.GET, "/api/v1/partners").permitAll() // Listing is public
                .requestMatchers(HttpMethod.GET, "/api/v1/partners/type/**").permitAll() // Type filtering is public
                
                // All other requests require authentication
                .anyRequest().authenticated()
            )
            // Add custom authentication filter for API keys
            .addFilterBefore(partnerApiKeyAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
            // CORS configuration
            .cors(cors -> cors.configurationSource(partnerCorsConfigurationSource()));
        
        return http.build();
    }
    
    /**
     * CORS configuration for partner APIs
     */
    @Bean
    public CorsConfigurationSource partnerCorsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        // Get allowed origins from environment variable or use defaults
        String allowedOrigins = System.getenv().getOrDefault("PARTNER_CORS_ORIGINS", 
            "http://localhost:5173,http://localhost:3000,https://partner.linka.com,https://admin.linka.com");
        
        configuration.setAllowedOriginPatterns(Arrays.asList(allowedOrigins.split(",")));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList(
            "Origin",
            "X-Requested-With", 
            "Content-Type",
            "Accept",
            "Authorization",
            "X-API-Key",
            "X-Partner-ID",
            "X-Request-ID",
            "X-CSRF-Token",
            "Cache-Control"
        ));
        configuration.setAllowCredentials(true);
        configuration.setExposedHeaders(Arrays.asList("Authorization", "Content-Disposition", "X-CSRF-Token"));
        
        // Add partner-specific headers
        configuration.setExposedHeaders(Arrays.asList(
            "X-RateLimit-Limit",
            "X-RateLimit-Remaining", 
            "X-RateLimit-Reset",
            "X-Partner-ID",
            "X-Request-ID"
        ));
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/v1/partners/**", configuration);
        return source;
    }
    
    /**
     * PartnerApiKeyAuthenticationFilter is managed as a @Component bean
     * and injected via constructor to avoid circular dependencies
     */
    
    /**
     * Rate limiting configuration for partner APIs
     */
    @Bean
    public PartnerRateLimitFilter partnerRateLimitFilter() {
        return new PartnerRateLimitFilter();
    }
}