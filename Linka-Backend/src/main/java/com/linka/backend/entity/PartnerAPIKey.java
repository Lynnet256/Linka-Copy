package com.linka.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.Base64;
import java.security.SecureRandom;

/**
 * Manages API keys for partner businesses
 * Each partner can have multiple API keys for different environments (dev, staging, prod)
 */
@Entity
@Table(name = "partner_api_keys")
public class PartnerAPIKey {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "API key name is required")
    @Size(max = 100, message = "API key name cannot exceed 100 characters")
    @Column(name = "key_name", nullable = false)
    private String keyName;
    
    @NotBlank(message = "API key value is required")
    @Column(name = "api_key", nullable = false, unique = true)
    private String apiKey;
    
    @Column(name = "key_hash", nullable = false)
    private String keyHash;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "partner_id", nullable = false)
    private Partner partner;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "environment", nullable = false)
    private Environment environment = Environment.PRODUCTION;
    
    @Column(name = "description")
    private String description;
    
    @Column(name = "last_used_at")
    private LocalDateTime lastUsedAt;
    
    @Column(name = "last_used_ip")
    private String lastUsedIp;
    
    @Column(name = "usage_count", nullable = false)
    private long usageCount = 0;
    
    @Column(name = "rate_limit_per_minute", nullable = false)
    private int rateLimitPerMinute = 60;
    
    @Column(name = "max_requests_per_day", nullable = false)
    private int maxRequestsPerDay = 1000;
    
    @Column(name = "burst_capacity", nullable = false)
    private int burstCapacity = 10;
    
    @Column(name = "requests_today", nullable = false)
    private int requestsToday = 0;
    
    @Column(name = "daily_reset_date")
    private LocalDateTime dailyResetDate;
    
    @Column(name = "allowed_ips", nullable = true)
    private String allowedIPs; // JSON array as string
    
    @Column(name = "is_active", nullable = false)
    private boolean active = true;
    
    @Column(name = "expires_at")
    private LocalDateTime expiresAt;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    @Column(name = "revoked_at")
    private LocalDateTime revokedAt;
    
    // Constructors
    public PartnerAPIKey() {}
    
    public PartnerAPIKey(String keyName, Partner partner, Environment environment) {
        this.keyName = keyName;
        this.partner = partner;
        this.environment = environment;
        generateApiKey();
    }
    
    public PartnerAPIKey(String keyName, Partner partner, Environment environment, int burstCapacity) {
        this.keyName = keyName;
        this.partner = partner;
        this.environment = environment;
        this.burstCapacity = burstCapacity;
        generateApiKey();
    }
    
    // Enum definitions
    public enum Environment {
        DEVELOPMENT,
        STAGING,
        PRODUCTION
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getKeyName() { return keyName; }
    public void setKeyName(String keyName) { this.keyName = keyName; }
    
    public String getApiKey() { return apiKey; }
    public void setApiKey(String apiKey) { 
        this.apiKey = apiKey;
        this.keyHash = generateHash(apiKey);
    }
    
    public String getKeyHash() { return keyHash; }
    public void setKeyHash(String keyHash) { this.keyHash = keyHash; }
    
    public Partner getPartner() { return partner; }
    public void setPartner(Partner partner) { this.partner = partner; }
    
    public Environment getEnvironment() { return environment; }
    public void setEnvironment(Environment environment) { this.environment = environment; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public LocalDateTime getLastUsedAt() { return lastUsedAt; }
    public void setLastUsedAt(LocalDateTime lastUsedAt) { this.lastUsedAt = lastUsedAt; }
    
    public String getLastUsedIp() { return lastUsedIp; }
    public void setLastUsedIp(String lastUsedIp) { this.lastUsedIp = lastUsedIp; }
    
    public long getUsageCount() { return usageCount; }
    public void setUsageCount(long usageCount) { this.usageCount = usageCount; }
    
    public int getRateLimitPerMinute() { return rateLimitPerMinute; }
    public void setRateLimitPerMinute(int rateLimitPerMinute) { this.rateLimitPerMinute = rateLimitPerMinute; }
    
    public int getMaxRequestsPerDay() { return maxRequestsPerDay; }
    public void setMaxRequestsPerDay(int maxRequestsPerDay) { this.maxRequestsPerDay = maxRequestsPerDay; }
    
    public int getBurstCapacity() { return burstCapacity; }
    public void setBurstCapacity(int burstCapacity) { this.burstCapacity = burstCapacity; }
    
    public int getRequestsToday() { return requestsToday; }
    public void setRequestsToday(int requestsToday) { this.requestsToday = requestsToday; }
    
    public LocalDateTime getDailyResetDate() { return dailyResetDate; }
    public void setDailyResetDate(LocalDateTime dailyResetDate) { this.dailyResetDate = dailyResetDate; }
    
    public String getAllowedIPs() { return allowedIPs; }
    public void setAllowedIPs(String allowedIPs) { this.allowedIPs = allowedIPs; }
    
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    
    public LocalDateTime getExpiresAt() { return expiresAt; }
    public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    
    public LocalDateTime getRevokedAt() { return revokedAt; }
    public void setRevokedAt(LocalDateTime revokedAt) { this.revokedAt = revokedAt; }
    
    // Helper methods
    public void generateApiKey() {
        SecureRandom random = new SecureRandom();
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String prefix = "lnka_" + environment.name().toLowerCase() + "_";
        this.apiKey = prefix + Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        this.keyHash = generateHash(this.apiKey);
    }
    
    private String generateHash(String apiKey) {
        // Simple hash for demo - in production, use proper cryptographic hashing
        return Integer.toHexString(apiKey.hashCode());
    }
    
    public boolean isExpired() {
        return expiresAt != null && LocalDateTime.now().isAfter(expiresAt);
    }
    
    public boolean isRevoked() {
        return revokedAt != null;
    }
    
    public boolean canMakeRequest() {
        return active && !isExpired() && !isRevoked() && 
               (requestsToday < maxRequestsPerDay) &&
               (partner == null || partner.isActive());
    }
    
    public void recordUsage(String ipAddress) {
        this.usageCount++;
        this.lastUsedAt = LocalDateTime.now();
        this.lastUsedIp = ipAddress;
        
        // Reset daily counter if it's a new day
        LocalDateTime today = LocalDateTime.now().toLocalDate().atStartOfDay();
        if (dailyResetDate == null || dailyResetDate.isBefore(today)) {
            this.requestsToday = 1;
            this.dailyResetDate = today;
        } else {
            this.requestsToday++;
        }
        
        // Update partner's daily usage
        if (partner != null) {
            partner.incrementApiCalls();
        }
    }
    
    public void resetDailyUsage() {
        this.requestsToday = 0;
        this.dailyResetDate = LocalDateTime.now().toLocalDate().atStartOfDay();
    }
    
    public void revoke() {
        this.active = false;
        this.revokedAt = LocalDateTime.now();
    }
    
    public void activate() {
        this.active = true;
        this.revokedAt = null;
    }
    
    public String getMaskedApiKey() {
        if (apiKey == null || apiKey.length() < 8) {
            return "***";
        }
        return apiKey.substring(0, 8) + "***" + apiKey.substring(apiKey.length() - 4);
    }
    
    public boolean hasIPRestriction() {
        return allowedIPs != null && !allowedIPs.trim().isEmpty();
    }
    
    public boolean isIPAllowed(String ipAddress) {
        if (!hasIPRestriction()) {
            return true; // No IP restriction means all IPs are allowed
        }
        
        // Parse allowed IPs and check if the given IP is in the list
        // This is a simplified implementation - in production, you might want to use CIDR notation
        String[] allowedIpArray = allowedIPs.split(",");
        for (String allowedIp : allowedIpArray) {
            if (allowedIp.trim().equals(ipAddress)) {
                return true;
            }
        }
        return false;
    }
}