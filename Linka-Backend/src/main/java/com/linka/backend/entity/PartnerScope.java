package com.linka.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * Defines permissions/scopes for partner businesses
 * Controls what API endpoints and operations each partner can access
 */
@Entity
@Table(name = "partner_scopes")
public class PartnerScope {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Scope name is required")
    @Size(max = 100, message = "Scope name cannot exceed 100 characters")
    @Column(name = "scope_name", nullable = false)
    private String scopeName;
    
    @Column(name = "description")
    private String description;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "partner_id", nullable = false)
    private Partner partner;
    
    @Column(name = "is_granted", nullable = false)
    private boolean granted = false;
    
    @Column(name = "granted_at")
    private LocalDateTime grantedAt;
    
    @Column(name = "revoked_at")
    private LocalDateTime revokedAt;
    
    @Column(name = "expires_at")
    private LocalDateTime expiresAt;
    
    @Column(name = "conditions", nullable = true)
    private String conditions; // JSON string for scope-specific conditions
    
    @Column(name = "rate_limit_override", nullable = true)
    private Integer rateLimitOverride; // Override partner's default rate limit
    
    @Column(name = "daily_limit_override", nullable = true)
    private Integer dailyLimitOverride; // Override partner's default daily limit
    
    @Column(name = "usage_count", nullable = false)
    private long usageCount = 0;
    
    @Column(name = "last_used_at")
    private LocalDateTime lastUsedAt;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    // Constructors
    public PartnerScope() {}
    
    public PartnerScope(String scopeName, Partner partner) {
        this.scopeName = scopeName;
        this.partner = partner;
    }
    
    // Predefined scopes for different business types
    public static class Scopes {
        // Basic read scopes
        public static final String LISTINGS_READ = "listings:read";
        public static final String USERS_READ = "users:read";
        public static final String CATEGORIES_READ = "categories:read";
        public static final String TRANSACTIONS_READ = "transactions:read";
        
        // Write scopes
        public static final String LISTINGS_WRITE = "listings:write";
        public static final String LISTINGS_UPDATE = "listings:update";
        public static final String LISTINGS_DELETE = "listings:delete";
        public static final String LISTINGS_BULK = "listings:bulk";
        
        // Order management scopes
        public static final String ORDERS_READ = "orders:read";
        public static final String ORDERS_WRITE = "orders:write";
        public static final String ORDERS_UPDATE = "orders:update";
        public static final String ORDERS_CANCEL = "orders:cancel";
        
        // Inventory management
        public static final String INVENTORY_READ = "inventory:read";
        public static final String INVENTORY_WRITE = "inventory:write";
        public static final String STOCK_SYNC = "stock:sync";
        
        // Payment and delivery
        public static final String PAYMENTS_READ = "payments:read";
        public static final String PAYMENTS_WRITE = "payments:write";
        public static final String DELIVERY_READ = "delivery:read";
        public static final String DELIVERY_WRITE = "delivery:write";
        public static final String TRACKING_READ = "tracking:read";
        
        // Analytics and reporting
        public static final String ANALYTICS_READ = "analytics:read";
        public static final String REPORTS_READ = "reports:read";
        public static final String EXPORT_DATA = "data:export";
        
        // Webhook management
        public static final String WEBHOOKS_READ = "webhooks:read";
        public static final String WEBHOOKS_WRITE = "webhooks:write";
        public static final String WEBHOOKS_DELETE = "webhooks:delete";
        
        // Admin scopes
        public static final String PARTNERS_READ = "partners:read";
        public static final String PARTNERS_WRITE = "partners:write";
        public static final String ADMIN_FULL = "admin:full";
        
        // Business type specific scopes
        public static final String CARGO_TRACKING = "cargo:tracking";
        public static final String WHOLESALE_BULK = "wholesale:bulk";
        public static final String ECOMMERCE_SYNC = "ecommerce:sync";
        public static final String DELIVERY_MANAGEMENT = "delivery:management";
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getScopeName() { return scopeName; }
    public void setScopeName(String scopeName) { this.scopeName = scopeName; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public Partner getPartner() { return partner; }
    public void setPartner(Partner partner) { this.partner = partner; }
    
    public boolean isGranted() { return granted; }
    public void setGranted(boolean granted) { this.granted = granted; }
    
    public LocalDateTime getGrantedAt() { return grantedAt; }
    public void setGrantedAt(LocalDateTime grantedAt) { this.grantedAt = grantedAt; }
    
    public LocalDateTime getRevokedAt() { return revokedAt; }
    public void setRevokedAt(LocalDateTime revokedAt) { this.revokedAt = revokedAt; }
    
    public LocalDateTime getExpiresAt() { return expiresAt; }
    public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }
    
    public String getConditions() { return conditions; }
    public void setConditions(String conditions) { this.conditions = conditions; }
    
    public Integer getRateLimitOverride() { return rateLimitOverride; }
    public void setRateLimitOverride(Integer rateLimitOverride) { this.rateLimitOverride = rateLimitOverride; }
    
    public Integer getDailyLimitOverride() { return dailyLimitOverride; }
    public void setDailyLimitOverride(Integer dailyLimitOverride) { this.dailyLimitOverride = dailyLimitOverride; }
    
    public long getUsageCount() { return usageCount; }
    public void setUsageCount(long usageCount) { this.usageCount = usageCount; }
    
    public LocalDateTime getLastUsedAt() { return lastUsedAt; }
    public void setLastUsedAt(LocalDateTime lastUsedAt) { this.lastUsedAt = lastUsedAt; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    
    // Helper methods
    public boolean isExpired() {
        return expiresAt != null && LocalDateTime.now().isAfter(expiresAt);
    }
    
    public boolean canUse() {
        return granted && !isExpired() && !isRevoked();
    }
    
    public boolean isRevoked() {
        return revokedAt != null;
    }
    
    public void grant() {
        this.granted = true;
        this.grantedAt = LocalDateTime.now();
        this.revokedAt = null;
    }
    
    public void revoke() {
        this.granted = false;
        this.revokedAt = LocalDateTime.now();
    }
    
    public void recordUsage() {
        this.usageCount++;
        this.lastUsedAt = LocalDateTime.now();
    }
    
    public Integer getEffectiveRateLimit() {
        return rateLimitOverride != null ? rateLimitOverride : (partner != null ? partner.getRateLimitPerMinute() : 60);
    }
    
    public Integer getEffectiveDailyLimit() {
        return dailyLimitOverride != null ? dailyLimitOverride : (partner != null ? partner.getMaxApiCallsPerDay() : 1000);
    }
    
    public boolean matchesCategory(String category) {
        // Check if scope is related to a specific category
        if (conditions == null) return true;
        
        // This is a simplified implementation
        // In practice, you'd parse the JSON conditions and check various criteria
        return true;
    }
    
    public static PartnerScope createReadScope(String scopeName, Partner partner) {
        PartnerScope scope = new PartnerScope(scopeName, partner);
        scope.setDescription("Read access for " + scopeName.split(":")[0]);
        return scope;
    }
    
    public static PartnerScope createWriteScope(String scopeName, Partner partner) {
        PartnerScope scope = new PartnerScope(scopeName, partner);
        scope.setDescription("Read and write access for " + scopeName.split(":")[0]);
        return scope;
    }
    
    public static PartnerScope createAdminScope(String scopeName, Partner partner) {
        PartnerScope scope = new PartnerScope(scopeName, partner);
        scope.setDescription("Full administrative access for " + scopeName.split(":")[0]);
        return scope;
    }
}