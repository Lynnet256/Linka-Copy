-- Migration V2: Create B2B Partner Management Schema
-- This migration creates all tables needed for the B2B API system

-- Partners table - stores business partner information
CREATE TABLE partners (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    business_name VARCHAR(200) NOT NULL,
    business_type VARCHAR(50) NOT NULL COMMENT 'CARGO_TRANSPORT, WHOLESALE_STORE, ECOMMERCE_PLATFORM, DELIVERY_SERVICE, etc.',
    contact_email VARCHAR(255) NOT NULL UNIQUE,
    contact_phone VARCHAR(20) NOT NULL,
    description TEXT,
    website VARCHAR(500),
    address VARCHAR(500),
    city VARCHAR(100),
    district VARCHAR(100),
    country VARCHAR(100) NOT NULL DEFAULT 'Uganda',
    tax_id VARCHAR(100),
    business_license VARCHAR(200),
    logo_url VARCHAR(500),
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING_VERIFICATION' COMMENT 'ACTIVE, SUSPENDED, DEACTIVATED, BANNED',
    subscription_tier VARCHAR(50) NOT NULL DEFAULT 'FREE' COMMENT 'FREE, BASIC, PROFESSIONAL, ENTERPRISE',
    rate_limit_per_minute INT NOT NULL DEFAULT 60,
    burst_capacity INT NOT NULL DEFAULT 100,
    max_api_calls_per_day INT NOT NULL DEFAULT 1000,
    api_calls_today INT NOT NULL DEFAULT 0,
    last_api_call_date DATETIME,
    webhook_url VARCHAR(500),
    webhook_secret VARCHAR(255),
    webhook_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    integration_config JSON,
    allowed_ips JSON,
    timezone VARCHAR(100) NOT NULL DEFAULT 'Africa/Kampala',
    preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
    api_version VARCHAR(10) NOT NULL DEFAULT 'v1',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    activated_at DATETIME,
    suspended_at DATETIME,
    deactivated_at DATETIME,
    
    INDEX idx_partners_business_type (business_type),
    INDEX idx_partners_status (status),
    INDEX idx_partners_subscription_tier (subscription_tier),
    INDEX idx_partners_contact_email (contact_email),
    INDEX idx_partners_created_at (created_at),
    INDEX idx_partners_last_api_call (last_api_call_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Business partners table';

-- Partner API Keys table - manages API keys for each partner
CREATE TABLE partner_api_keys (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    key_name VARCHAR(100) NOT NULL,
    api_key VARCHAR(255) NOT NULL UNIQUE,
    key_hash VARCHAR(255) NOT NULL,
    partner_id BIGINT NOT NULL,
    environment VARCHAR(20) NOT NULL DEFAULT 'PRODUCTION' COMMENT 'DEVELOPMENT, STAGING, PRODUCTION',
    description VARCHAR(500),
    last_used_at DATETIME,
    last_used_ip VARCHAR(45),
    usage_count BIGINT NOT NULL DEFAULT 0,
    rate_limit_per_minute INT NOT NULL DEFAULT 60,
    max_requests_per_day INT NOT NULL DEFAULT 1000,
    requests_today INT NOT NULL DEFAULT 0,
    daily_reset_date DATETIME,
    allowed_ips TEXT COMMENT 'JSON array of allowed IP addresses',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    expires_at DATETIME,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    revoked_at DATETIME,
    
    FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE,
    INDEX idx_api_keys_partner (partner_id),
    INDEX idx_api_keys_hash (key_hash),
    INDEX idx_api_keys_active (is_active),
    INDEX idx_api_keys_environment (environment),
    INDEX idx_api_keys_expires (expires_at),
    INDEX idx_api_keys_last_used (last_used_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Partner API keys table';

-- Webhooks table - manages webhook configurations
CREATE TABLE webhooks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    webhook_name VARCHAR(100) NOT NULL,
    endpoint_url VARCHAR(500) NOT NULL,
    secret VARCHAR(255) NOT NULL,
    partner_id BIGINT NOT NULL,
    event_types JSON NOT NULL COMMENT 'JSON array of event types this webhook listens to',
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' COMMENT 'ACTIVE, INACTIVE, FAILED, SUSPENDED',
    description VARCHAR(500),
    retry_attempts INT NOT NULL DEFAULT 3,
    timeout_seconds INT NOT NULL DEFAULT 30,
    success_rate DECIMAL(5,2) DEFAULT 100.00,
    total_deliveries BIGINT NOT NULL DEFAULT 0,
    successful_deliveries BIGINT NOT NULL DEFAULT 0,
    failed_deliveries BIGINT NOT NULL DEFAULT 0,
    last_delivery_at DATETIME,
    last_successful_delivery_at DATETIME,
    last_failed_delivery_at DATETIME,
    last_error_message TEXT,
    rate_limit_per_minute INT NOT NULL DEFAULT 60,
    burst_capacity INT NOT NULL DEFAULT 10,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    filters JSON COMMENT 'JSON string for advanced filtering',
    headers JSON COMMENT 'JSON string for custom HTTP headers',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deactivated_at DATETIME,
    
    FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE,
    INDEX idx_webhooks_partner (partner_id),
    INDEX idx_webhooks_status (status),
    INDEX idx_webhooks_endpoint (endpoint_url),
    INDEX idx_webhooks_active (is_active),
    INDEX idx_webhooks_last_delivery (last_delivery_at),
    INDEX idx_webhooks_success_rate (success_rate)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Webhooks table';

-- Webhook events table - stores webhook delivery logs
CREATE TABLE webhook_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    webhook_id BIGINT NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    payload JSON NOT NULL,
    status VARCHAR(20) NOT NULL COMMENT 'PENDING, SENT, FAILED',
    attempts INT NOT NULL DEFAULT 0,
    response_status_code INT,
    response_body TEXT,
    error_message TEXT,
    delivered_at DATETIME,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (webhook_id) REFERENCES webhooks(id) ON DELETE CASCADE,
    INDEX idx_webhook_events_webhook (webhook_id),
    INDEX idx_webhook_events_type (event_type),
    INDEX idx_webhook_events_status (status),
    INDEX idx_webhook_events_delivered (delivered_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Webhook delivery events log';

-- Partner scopes table - manages permissions for each partner
CREATE TABLE partner_scopes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    scope_name VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    partner_id BIGINT NOT NULL,
    is_granted BOOLEAN NOT NULL DEFAULT FALSE,
    granted_at DATETIME,
    revoked_at DATETIME,
    expires_at DATETIME,
    conditions JSON COMMENT 'JSON string for scope-specific conditions',
    rate_limit_override INT,
    daily_limit_override INT,
    usage_count BIGINT NOT NULL DEFAULT 0,
    last_used_at DATETIME,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE,
    INDEX idx_scopes_partner (partner_id),
    INDEX idx_scopes_name (scope_name),
    INDEX idx_scopes_granted (is_granted),
    INDEX idx_scopes_expires (expires_at),
    INDEX idx_scopes_usage (usage_count),
    UNIQUE KEY uk_partner_scope (partner_id, scope_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Partner permissions and scopes table';

-- API request logs table - tracks API usage for analytics
CREATE TABLE api_request_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    api_key_id BIGINT NOT NULL,
    partner_id BIGINT NOT NULL,
    endpoint VARCHAR(500) NOT NULL,
    method VARCHAR(10) NOT NULL,
    status_code INT,
    response_time_ms INT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    request_size_bytes INT,
    response_size_bytes INT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (api_key_id) REFERENCES partner_api_keys(id) ON DELETE CASCADE,
    FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE,
    INDEX idx_api_logs_partner (partner_id),
    INDEX idx_api_logs_api_key (api_key_id),
    INDEX idx_api_logs_endpoint (endpoint),
    INDEX idx_api_logs_created (created_at),
    INDEX idx_api_logs_status (status_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='API request logging table';

-- Partner analytics table - stores aggregated usage statistics
CREATE TABLE partner_analytics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    partner_id BIGINT NOT NULL,
    date DATE NOT NULL,
    total_requests INT NOT NULL DEFAULT 0,
    successful_requests INT NOT NULL DEFAULT 0,
    failed_requests INT NOT NULL DEFAULT 0,
    average_response_time_ms DECIMAL(10,2) DEFAULT 0,
    peak_concurrent_requests INT NOT NULL DEFAULT 0,
    top_endpoints JSON COMMENT 'JSON object with endpoint usage counts',
    error_breakdown JSON COMMENT 'JSON object with error type counts',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE,
    UNIQUE KEY uk_partner_analytics (partner_id, date),
    INDEX idx_analytics_date (date),
    INDEX idx_analytics_partner (partner_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Partner usage analytics table';

-- Integration configurations table - stores business-specific settings
CREATE TABLE integration_configs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    partner_id BIGINT NOT NULL,
    integration_type VARCHAR(100) NOT NULL COMMENT 'CARGO, WHOLESALE, ECOMMERCE, DELIVERY',
    config_data JSON NOT NULL COMMENT 'JSON configuration data',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE,
    INDEX idx_integration_partner (partner_id),
    INDEX idx_integration_type (integration_type),
    INDEX idx_integration_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Business integration configurations';

-- Rate limit tracking table - for distributed rate limiting
CREATE TABLE rate_limit_tracking (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    partner_id BIGINT NOT NULL,
    api_key_id BIGINT,
    scope_name VARCHAR(100),
    requests_count INT NOT NULL DEFAULT 0,
    window_start DATETIME NOT NULL,
    window_end DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE,
    FOREIGN KEY (api_key_id) REFERENCES partner_api_keys(id) ON DELETE SET NULL,
    INDEX idx_rate_limit_partner (partner_id),
    INDEX idx_rate_limit_window (window_start, window_end),
    INDEX idx_rate_limit_scope (scope_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Rate limit tracking for distributed systems';

-- Insert default scopes for different business types
INSERT INTO partner_scopes (scope_name, description, partner_id, is_granted, created_at) VALUES
-- Read-only scopes (basic access)
('listings:read', 'Read access to product listings', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('users:read', 'Read access to user information', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('categories:read', 'Read access to categories', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),

-- Write scopes (for sellers and service providers)
('listings:write', 'Create and manage listings', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('listings:update', 'Update existing listings', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('listings:delete', 'Delete listings', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('listings:bulk', 'Bulk operations on listings', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),

-- Order management
('orders:read', 'Read access to orders', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('orders:write', 'Create and manage orders', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('orders:update', 'Update order status', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('orders:cancel', 'Cancel orders', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),

-- Inventory management
('inventory:read', 'Read inventory data', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('inventory:write', 'Update inventory', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('stock:sync', 'Synchronize stock levels', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),

-- Payment and delivery
('payments:read', 'Read payment information', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('payments:write', 'Process payments', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('delivery:read', 'Read delivery information', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('delivery:write', 'Manage deliveries', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('tracking:read', 'Read tracking information', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),

-- Analytics and reporting
('analytics:read', 'Access analytics data', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('reports:read', 'Access reports', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('data:export', 'Export data', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),

-- Webhook management
('webhooks:read', 'Read webhook configurations', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('webhooks:write', 'Manage webhooks', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('webhooks:delete', 'Delete webhooks', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),

-- Business type specific scopes
('cargo:tracking', 'Cargo tracking capabilities', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('wholesale:bulk', 'Wholesale bulk operations', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('ecommerce:sync', 'E-commerce synchronization', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('delivery:management', 'Delivery management', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),

-- Admin scopes
('partners:read', 'Read partner information (admin only)', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('partners:write', 'Manage partners (admin only)', (SELECT id FROM partners LIMIT 1), FALSE, NOW()),
('admin:full', 'Full admin access', (SELECT id FROM partners LIMIT 1), FALSE, NOW());

-- Create views for common queries

-- Partner summary view
CREATE VIEW partner_summary AS
SELECT 
    p.id,
    p.business_name,
    p.business_type,
    p.status,
    p.subscription_tier,
    p.api_calls_today,
    p.max_api_calls_per_day,
    p.created_at,
    COUNT(DISTINCT ak.id) as active_api_keys,
    COUNT(DISTINCT w.id) as active_webhooks,
    COUNT(DISTINCT ps.id) as granted_scopes
FROM partners p
LEFT JOIN partner_api_keys ak ON p.id = ak.partner_id AND ak.is_active = TRUE
LEFT JOIN webhooks w ON p.id = w.partner_id AND w.is_active = TRUE
LEFT JOIN partner_scopes ps ON p.id = ps.partner_id AND ps.is_granted = TRUE
GROUP BY p.id, p.business_name, p.business_type, p.status, p.subscription_tier, 
         p.api_calls_today, p.max_api_calls_per_day, p.created_at;

-- API usage summary view
CREATE VIEW api_usage_summary AS
SELECT 
    p.id as partner_id,
    p.business_name,
    DATE(arl.created_at) as usage_date,
    COUNT(*) as total_requests,
    COUNT(CASE WHEN arl.status_code >= 200 AND arl.status_code < 300 THEN 1 END) as successful_requests,
    COUNT(CASE WHEN arl.status_code >= 400 THEN 1 END) as failed_requests,
    AVG(arl.response_time_ms) as avg_response_time,
    arl.endpoint,
    arl.method
FROM partners p
INNER JOIN api_request_logs arl ON p.id = arl.partner_id
GROUP BY p.id, p.business_name, DATE(arl.created_at), arl.endpoint, arl.method;

-- Add comments to explain the schema
ALTER TABLE partners COMMENT = 'Stores business partner information for B2B integrations';
ALTER TABLE partner_api_keys COMMENT = 'Manages API keys for partner authentication';
ALTER TABLE webhooks COMMENT = 'Configures webhooks for real-time notifications';
ALTER TABLE partner_scopes COMMENT = 'Manages permissions and scopes for each partner';
ALTER TABLE api_request_logs COMMENT = 'Logs all API requests for analytics and monitoring';
ALTER TABLE partner_analytics COMMENT = 'Aggregated daily analytics for partners';