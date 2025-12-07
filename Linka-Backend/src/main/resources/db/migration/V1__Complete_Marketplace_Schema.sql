-- =============================================================================
-- LINKA MARKETPLACE DATABASE SCHEMA
-- =============================================================================
-- Comprehensive single-file migration for the Linka marketplace platform
-- Including listings, users, partners, webhooks, transactions, and reviews
-- 
-- Domain Description:
-- - Marketplace platform with multi-vendor listing capabilities
-- - User management with business and individual accounts
-- - Partner API integration with scoping and authentication
-- - Transaction processing with multiple payment methods
-- - Review system for listings and transactions
-- - Webhook event system for partner integrations
-- - Hierarchical category system for product organization
-- 
-- Features:
-- - Full referential integrity with foreign keys
-- - Optimized indexes for common query patterns
-- - CHECK constraints for data validation (no ENUM types)
-- - Proper numeric precision for financial data
-- - Timestamp tracking for audit trails
-- - Unique constraints for business logic enforcement
-- 
-- Enumerations (enforced via CHECK constraints):
-- - condition_type: new, like_new, good, fair, poor, refurbished, used
-- - listing_type: product, service, digital, ticket, rental
-- - status (users): active, inactive, suspended, pending_verification
-- - gender: male, female, other, prefer_not_to_say
-- - user_type: individual, business, admin
-- - business_type: sole_proprietorship, partnership, corporation, llc, non_profit
-- - status (partners): active, inactive, suspended, pending_approval
-- - subscription_tier: basic, standard, premium, enterprise
-- - payment_method: card, bank_transfer, mobile_money, cash, crypto, wallet
-- - payment_status: pending, processing, completed, failed, refunded, cancelled
-- - delivery_status: pending, processing, shipped, delivered, failed, returned
-- - transaction_status: pending, confirmed, processing, completed, disputed, cancelled, refunded
-- - environment: sandbox, staging, production
-- =============================================================================

-- Drop existing tables if they exist (for clean migration)
DROP TABLE IF EXISTS webhook_events CASCADE;
DROP TABLE IF EXISTS webhooks CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS listing_images CASCADE;
DROP TABLE IF EXISTS listing_attributes CASCADE;
DROP TABLE IF EXISTS listings CASCADE;
DROP TABLE IF EXISTS partner_api_keys CASCADE;
DROP TABLE IF EXISTS partner_scopes CASCADE;
DROP TABLE IF EXISTS partners CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- =============================================================================
-- CORE TABLES
-- =============================================================================

-- Users table with comprehensive user management
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    phone TEXT,
    date_of_birth DATE,
    gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
    user_type TEXT NOT NULL DEFAULT 'individual' CHECK (user_type IN ('individual', 'business', 'admin')),
    business_type TEXT CHECK (business_type IN ('sole_proprietorship', 'partnership', 'corporation', 'llc', 'non_profit')),
    business_name TEXT,
    business_registration_number TEXT,
    tax_id TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended', 'pending_verification')),
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
    two_factor_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    profile_image_url TEXT,
    bio TEXT,
    website_url TEXT,
    social_links JSONB DEFAULT '{}',
    address_line1 TEXT,
    address_line2 TEXT,
    city TEXT,
    state_province TEXT,
    postal_code TEXT,
    country TEXT NOT NULL DEFAULT 'Kenya',
    latitude NUMERIC(10, 8),
    longitude NUMERIC(11, 8),
    timezone TEXT DEFAULT 'Africa/Nairobi',
    preferred_language TEXT DEFAULT 'en',
    notification_preferences JSONB DEFAULT '{"email": true, "sms": false, "push": true}',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP,
    password_changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT users_email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT users_phone_format CHECK (phone IS NULL OR phone ~ '^\+?[1-9]\d{1,14}$'),
    CONSTRAINT users_coordinates_valid CHECK (
        (latitude IS NULL AND longitude IS NULL) OR 
        (latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180)
    )
);

-- Categories table with hierarchical structure
CREATE TABLE categories (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    parent_id BIGINT REFERENCES categories(id) ON DELETE CASCADE,
    image_url TEXT,
    icon_name TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    meta_title TEXT,
    meta_description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT categories_no_self_reference CHECK (id != parent_id OR parent_id IS NULL)
);

-- Listings table with comprehensive product/service information
CREATE TABLE listings (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT NOT NULL,
    short_description TEXT,
    sku TEXT,
    barcode TEXT,
    condition_type TEXT NOT NULL CHECK (condition_type IN ('new', 'like_new', 'good', 'fair', 'poor', 'refurbished', 'used')),
    listing_type TEXT NOT NULL DEFAULT 'product' CHECK (listing_type IN ('product', 'service', 'digital', 'ticket', 'rental')),
    category_id BIGINT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    seller_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    price NUMERIC(15, 2) NOT NULL CHECK (price >= 0),
    original_price NUMERIC(15, 2) CHECK (original_price >= 0),
    currency TEXT NOT NULL DEFAULT 'KES',
    quantity_available INTEGER CHECK (quantity_available >= 0),
    minimum_order_quantity INTEGER DEFAULT 1 CHECK (minimum_order_quantity > 0),
    maximum_order_quantity INTEGER CHECK (maximum_order_quantity IS NULL OR maximum_order_quantity > 0),
    weight_kg NUMERIC(10, 3) CHECK (weight_kg >= 0),
    dimensions_length_cm NUMERIC(8, 2) CHECK (dimensions_length_cm > 0),
    dimensions_width_cm NUMERIC(8, 2) CHECK (dimensions_width_cm > 0),
    dimensions_height_cm NUMERIC(8, 2) CHECK (dimensions_height_cm > 0),
    brand TEXT,
    model TEXT,
    color TEXT,
    size TEXT,
    material TEXT,
    tags TEXT[],
    features TEXT[],
    specifications JSONB DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'sold', 'inactive', 'expired', 'pending_approval', 'rejected')),
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    premium BOOLEAN NOT NULL DEFAULT FALSE,
    urgent BOOLEAN NOT NULL DEFAULT FALSE,
    negotiable BOOLEAN NOT NULL DEFAULT TRUE,
    pickup_available BOOLEAN NOT NULL DEFAULT TRUE,
    delivery_available BOOLEAN NOT NULL DEFAULT FALSE,
    shipping_cost NUMERIC(10, 2) DEFAULT 0 CHECK (shipping_cost >= 0),
    handling_time_days INTEGER DEFAULT 1 CHECK (handling_time_days >= 0),
    return_policy TEXT,
    warranty_info TEXT,
    views_count INTEGER DEFAULT 0,
    favorites_count INTEGER DEFAULT 0,
    inquiries_count INTEGER DEFAULT 0,
    shares_count INTEGER DEFAULT 0,
    location_city TEXT,
    location_state TEXT,
    location_country TEXT DEFAULT 'Kenya',
    latitude NUMERIC(10, 8),
    longitude NUMERIC(11, 8),
    expires_at TIMESTAMP,
    published_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    
    CONSTRAINT listings_pricing_logic CHECK (
        original_price IS NULL OR price <= original_price
    ),
    CONSTRAINT listings_dimensions_valid CHECK (
        (dimensions_length_cm IS NULL AND dimensions_width_cm IS NULL AND dimensions_height_cm IS NULL) OR
        (dimensions_length_cm > 0 AND dimensions_width_cm > 0 AND dimensions_height_cm > 0)
    ),
    CONSTRAINT listings_location_valid CHECK (
        (latitude IS NULL AND longitude IS NULL) OR 
        (latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180)
    )
);

-- Listing attributes for flexible product characteristics
CREATE TABLE listing_attributes (
    id BIGSERIAL PRIMARY KEY,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    attribute_name TEXT NOT NULL,
    attribute_value TEXT NOT NULL,
    attribute_type TEXT DEFAULT 'text' CHECK (attribute_type IN ('text', 'number', 'boolean', 'select', 'multiselect')),
    is_searchable BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(listing_id, attribute_name)
);

-- Listing images with metadata
CREATE TABLE listing_images (
    id BIGSERIAL PRIMARY KEY,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    thumbnail_url TEXT,
    alt_text TEXT,
    sort_order INTEGER DEFAULT 0,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    file_size_bytes BIGINT CHECK (file_size_bytes > 0),
    width_pixels INTEGER CHECK (width_pixels > 0),
    height_pixels INTEGER CHECK (height_pixels > 0),
    mime_type TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Partners table for API integrations
CREATE TABLE partners (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    website_url TEXT,
    contact_email TEXT NOT NULL,
    contact_phone TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended', 'pending_approval')),
    environment TEXT NOT NULL DEFAULT 'production' CHECK (environment IN ('sandbox', 'staging', 'production')),
    webhook_base_url TEXT,
    rate_limit_per_hour INTEGER DEFAULT 1000,
    rate_limit_per_day INTEGER DEFAULT 10000,
    subscription_tier TEXT NOT NULL DEFAULT 'basic' CHECK (subscription_tier IN ('basic', 'standard', 'premium', 'enterprise')),
    monthly_fee NUMERIC(10, 2) DEFAULT 0,
    setup_fee NUMERIC(10, 2) DEFAULT 0,
    commission_rate NUMERIC(5, 4) DEFAULT 0.0000,
    terms_accepted BOOLEAN NOT NULL DEFAULT FALSE,
    data_processing_agreement BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_active_at TIMESTAMP
);

-- Partner API keys with security
CREATE TABLE partner_api_keys (
    id BIGSERIAL PRIMARY KEY,
    partner_id BIGINT NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
    api_key TEXT NOT NULL,
    api_secret_hash TEXT NOT NULL,
    key_name TEXT NOT NULL,
    environment TEXT NOT NULL CHECK (environment IN ('sandbox', 'staging', 'production')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    permissions TEXT[] DEFAULT '{}',
    ip_whitelist TEXT[] DEFAULT '{}',
    rate_limit_per_hour INTEGER,
    rate_limit_per_day INTEGER,
    last_used_at TIMESTAMP,
    expires_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP
);

-- Partner scopes for granular permissions
CREATE TABLE partner_scopes (
    id BIGSERIAL PRIMARY KEY,
    partner_id BIGINT NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
    scope_name TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(partner_id, scope_name)
);

-- Transactions table with comprehensive payment tracking
CREATE TABLE transactions (
    id BIGSERIAL PRIMARY KEY,
    transaction_reference TEXT NOT NULL,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE RESTRICT,
    buyer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    seller_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price NUMERIC(15, 2) NOT NULL CHECK (unit_price > 0),
    total_amount NUMERIC(15, 2) NOT NULL CHECK (total_amount > 0),
    currency TEXT NOT NULL DEFAULT 'KES',
    subtotal NUMERIC(15, 2) NOT NULL CHECK (subtotal >= 0),
    tax_amount NUMERIC(15, 2) DEFAULT 0 CHECK (tax_amount >= 0),
    shipping_cost NUMERIC(10, 2) DEFAULT 0 CHECK (shipping_cost >= 0),
    discount_amount NUMERIC(10, 2) DEFAULT 0 CHECK (discount_amount >= 0),
    platform_fee NUMERIC(10, 2) DEFAULT 0 CHECK (platform_fee >= 0),
    payment_method TEXT CHECK (payment_method IN ('card', 'bank_transfer', 'mobile_money', 'cash', 'crypto', 'wallet')),
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled')),
    delivery_status TEXT NOT NULL DEFAULT 'pending' CHECK (delivery_status IN ('pending', 'processing', 'shipped', 'delivered', 'failed', 'returned')),
    transaction_status TEXT NOT NULL DEFAULT 'pending' CHECK (transaction_status IN ('pending', 'confirmed', 'processing', 'completed', 'disputed', 'cancelled', 'refunded')),
    payment_reference TEXT,
    payment_gateway TEXT,
    gateway_transaction_id TEXT,
    invoice_url TEXT,
    receipt_url TEXT,
    shipping_address JSONB,
    billing_address JSONB,
    tracking_number TEXT,
    shipping_provider TEXT,
    estimated_delivery_date DATE,
    actual_delivery_date DATE,
    notes TEXT,
    admin_notes TEXT,
    dispute_reason TEXT,
    refund_amount NUMERIC(10, 2),
    refund_reason TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    cancelled_at TIMESTAMP,
    refunded_at TIMESTAMP
);

-- Reviews table with comprehensive rating system
CREATE TABLE reviews (
    id BIGSERIAL PRIMARY KEY,
    listing_id BIGINT REFERENCES listings(id) ON DELETE CASCADE,
    transaction_id BIGINT REFERENCES transactions(id) ON DELETE CASCADE,
    reviewer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reviewee_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title TEXT,
    comment TEXT,
    pros TEXT,
    cons TEXT,
    would_recommend BOOLEAN,
    is_verified_purchase BOOLEAN DEFAULT FALSE,
    is_anonymous BOOLEAN DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('pending', 'published', 'flagged', 'hidden')),
    helpful_votes INTEGER DEFAULT 0,
    total_votes INTEGER DEFAULT 0,
    response_from_reviewee TEXT,
    response_date TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT reviews_listing_or_transaction CHECK (
        (listing_id IS NOT NULL AND transaction_id IS NULL) OR
        (listing_id IS NULL AND transaction_id IS NOT NULL)
    )
);

-- Webhooks table for partner integrations
CREATE TABLE webhooks (
    id BIGSERIAL PRIMARY KEY,
    partner_id BIGINT NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    secret TEXT,
    events TEXT[] NOT NULL DEFAULT '{}',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    retry_attempts INTEGER DEFAULT 3,
    timeout_seconds INTEGER DEFAULT 30,
    last_triggered_at TIMESTAMP,
    last_success_at TIMESTAMP,
    last_failure_at TIMESTAMP,
    failure_count INTEGER DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(partner_id, url)
);

-- Webhook events table for delivery tracking
CREATE TABLE webhook_events (
    id BIGSERIAL PRIMARY KEY,
    webhook_id BIGINT NOT NULL REFERENCES webhooks(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    payload JSONB NOT NULL,
    attempt_number INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'failed')),
    response_status_code INTEGER,
    response_body TEXT,
    response_headers JSONB,
    error_message TEXT,
    next_retry_at TIMESTAMP,
    delivered_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================================
-- UNIQUE CONSTRAINTS
-- =============================================================================

-- Users unique constraints
ALTER TABLE users ADD CONSTRAINT users_email_unique UNIQUE (email);

-- Categories unique constraints
ALTER TABLE categories ADD CONSTRAINT categories_slug_unique UNIQUE (slug);

-- Listings unique constraints
ALTER TABLE listings ADD CONSTRAINT listings_slug_unique UNIQUE (slug);

-- Partner API keys unique constraints
ALTER TABLE partner_api_keys ADD CONSTRAINT partner_api_keys_api_key_unique UNIQUE (api_key);

-- Transactions unique constraints
ALTER TABLE transactions ADD CONSTRAINT transactions_reference_unique UNIQUE (transaction_reference);

-- =============================================================================
-- PARTIAL UNIQUE INDEXES
-- =============================================================================

-- Unique active API key per partner per environment
CREATE UNIQUE INDEX idx_partner_api_keys_unique_active_per_env 
    ON partner_api_keys(partner_id, environment) 
    WHERE is_active = TRUE AND revoked_at IS NULL;

-- Unique SKU per seller (partial index for non-null SKUs)
CREATE UNIQUE INDEX idx_listings_sku_unique 
    ON listings(seller_id, sku) 
    WHERE sku IS NOT NULL AND deleted_at IS NULL;

-- Unique barcode per seller (partial index for non-null barcodes)
CREATE UNIQUE INDEX idx_listings_barcode_unique 
    ON listings(seller_id, barcode) 
    WHERE barcode IS NOT NULL AND deleted_at IS NULL;

-- =============================================================================
-- INDEXES FOR PERFORMANCE OPTIMIZATION
-- =============================================================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_user_type ON users(user_type);
CREATE INDEX idx_users_business_type ON users(business_type) WHERE business_type IS NOT NULL;
CREATE INDEX idx_users_created_at ON users(created_at DESC);
CREATE INDEX idx_users_location ON users(country, state_province, city);
CREATE INDEX idx_users_coordinates ON users(latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- Categories indexes
CREATE INDEX idx_categories_parent_id ON categories(parent_id);
CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_active ON categories(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_categories_sort_order ON categories(sort_order);

-- Listings indexes
CREATE INDEX idx_listings_seller_id ON listings(seller_id);
CREATE INDEX idx_listings_category_id ON listings(category_id);
CREATE INDEX idx_listings_status ON listings(status);
CREATE INDEX idx_listings_featured ON listings(featured) WHERE featured = TRUE;
CREATE INDEX idx_listings_premium ON listings(premium) WHERE premium = TRUE;
CREATE INDEX idx_listings_type ON listings(listing_type);
CREATE INDEX idx_listings_condition ON listings(condition_type);
CREATE INDEX idx_listings_price ON listings(price);
CREATE INDEX idx_listings_price_range ON listings(price, currency);
CREATE INDEX idx_listings_created_at ON listings(created_at DESC);
CREATE INDEX idx_listings_published_at ON listings(published_at DESC) WHERE published_at IS NOT NULL;
CREATE INDEX idx_listings_expires_at ON listings(expires_at) WHERE expires_at IS NOT NULL;
CREATE INDEX idx_listings_location ON listings(location_city, location_state, location_country);
CREATE INDEX idx_listings_location_category ON listings(location_country, location_city, category_id);
CREATE INDEX idx_listings_coordinates ON listings(latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;
CREATE INDEX idx_listings_views ON listings(views_count DESC);
CREATE INDEX idx_listings_favorites ON listings(favorites_count DESC);
CREATE INDEX idx_listings_search_text ON listings USING gin(to_tsvector('english', title || ' ' || description));
CREATE INDEX idx_listings_tags ON listings USING gin(tags);
CREATE INDEX idx_listings_sku ON listings(sku) WHERE sku IS NOT NULL;
CREATE INDEX idx_listings_barcode ON listings(barcode) WHERE barcode IS NOT NULL;
CREATE INDEX idx_listings_active_sellers ON listings(seller_id, status) WHERE status IN ('active', 'featured', 'premium');

-- Listing attributes indexes
CREATE INDEX idx_listing_attributes_listing_id ON listing_attributes(listing_id);
CREATE INDEX idx_listing_attributes_searchable ON listing_attributes(is_searchable) WHERE is_searchable = TRUE;
CREATE INDEX idx_listing_attributes_name ON listing_attributes(attribute_name);

-- Listing images indexes
CREATE INDEX idx_listing_images_listing_id ON listing_images(listing_id);
CREATE INDEX idx_listing_images_primary ON listing_images(listing_id) WHERE is_primary = TRUE;
CREATE INDEX idx_listing_images_order ON listing_images(listing_id, sort_order);

-- Partners indexes
CREATE INDEX idx_partners_status ON partners(status);
CREATE INDEX idx_partners_environment ON partners(environment);
CREATE INDEX idx_partners_tier ON partners(subscription_tier);
CREATE INDEX idx_partners_created_at ON partners(created_at DESC);
CREATE INDEX idx_partners_active ON partners(last_active_at DESC) WHERE status = 'active';

-- Partner API keys indexes
CREATE INDEX idx_partner_api_keys_partner_id ON partner_api_keys(partner_id);
CREATE INDEX idx_partner_api_keys_key ON partner_api_keys(api_key);
CREATE INDEX idx_partner_api_keys_active ON partner_api_keys(partner_id, environment) WHERE is_active = TRUE;
CREATE INDEX idx_partner_api_keys_expires ON partner_api_keys(expires_at) WHERE expires_at IS NOT NULL;
CREATE INDEX idx_partner_api_keys_usage ON partner_api_keys(last_used_at DESC) WHERE is_active = TRUE;

-- Partner scopes indexes
CREATE INDEX idx_partner_scopes_partner_id ON partner_scopes(partner_id);
CREATE INDEX idx_partner_scopes_active ON partner_scopes(partner_id) WHERE is_active = TRUE;

-- Reviews indexes
CREATE INDEX idx_reviews_listing_id ON reviews(listing_id);
CREATE INDEX idx_reviews_listing_rating ON reviews(listing_id, rating);
CREATE INDEX idx_reviews_reviewer_id ON reviews(reviewer_id);
CREATE INDEX idx_reviews_reviewee_id ON reviews(reviewee_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_transaction_id ON reviews(transaction_id);
CREATE INDEX idx_reviews_status ON reviews(status);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);
CREATE INDEX idx_reviews_verified ON reviews(is_verified_purchase) WHERE is_verified_purchase = TRUE;

-- Transactions indexes
CREATE INDEX idx_transactions_reference ON transactions(transaction_reference);
CREATE INDEX idx_transactions_listing_id ON transactions(listing_id);
CREATE INDEX idx_transactions_buyer_id ON transactions(buyer_id);
CREATE INDEX idx_transactions_seller_id ON transactions(seller_id);
CREATE INDEX idx_transactions_status ON transactions(transaction_status);
CREATE INDEX idx_transactions_payment_status ON transactions(payment_status);
CREATE INDEX idx_transactions_delivery_status ON transactions(delivery_status);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX idx_transactions_completed_at ON transactions(completed_at DESC) WHERE completed_at IS NOT NULL;
CREATE INDEX idx_transactions_amount ON transactions(total_amount);
CREATE INDEX idx_transactions_payment_method ON transactions(payment_method);
CREATE INDEX idx_transactions_statuses ON transactions(transaction_status, payment_status, delivery_status);

-- Webhooks indexes
CREATE INDEX idx_webhooks_partner_id ON webhooks(partner_id);
CREATE INDEX idx_webhooks_active ON webhooks(partner_id) WHERE is_active = TRUE;
CREATE INDEX idx_webhooks_events ON webhooks USING gin(events);

-- Webhook events indexes
CREATE INDEX idx_webhook_events_webhook_id ON webhook_events(webhook_id);
CREATE INDEX idx_webhook_events_type ON webhook_events(event_type);
CREATE INDEX idx_webhook_events_status ON webhook_events(status);
CREATE INDEX idx_webhook_events_created_at ON webhook_events(created_at DESC);
CREATE INDEX idx_webhook_events_retry ON webhook_events(next_retry_at) WHERE status = 'failed';

-- =============================================================================
-- TRIGGERS FOR AUTOMATIC UPDATES
-- =============================================================================

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_listings_updated_at BEFORE UPDATE ON listings FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_partners_updated_at BEFORE UPDATE ON partners FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_webhooks_updated_at BEFORE UPDATE ON webhooks FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- =============================================================================
-- VIEWS FOR COMMON QUERIES
-- =============================================================================

-- Active listings with seller and category information
CREATE VIEW active_listings_view AS
SELECT 
    l.*,
    u.first_name || ' ' || u.last_name as seller_name,
    u.email as seller_email,
    u.phone as seller_phone,
    c.name as category_name,
    c.slug as category_slug,
    (SELECT image_url FROM listing_images WHERE listing_id = l.id AND is_primary = TRUE LIMIT 1) as primary_image_url,
    (SELECT COUNT(*) FROM reviews WHERE listing_id = l.id AND status = 'published') as review_count,
    (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE listing_id = l.id AND status = 'published') as average_rating
FROM listings l
JOIN users u ON l.seller_id = u.id
JOIN categories c ON l.category_id = c.id
WHERE l.status = 'active' AND l.deleted_at IS NULL;

-- Partner statistics view
CREATE VIEW partner_statistics_view AS
SELECT 
    p.*,
    COUNT(DISTINCT pak.id) as api_key_count,
    COUNT(DISTINCT ps.id) as scope_count,
    COUNT(DISTINCT w.id) as webhook_count,
    COUNT(DISTINCT we.id) as total_events_sent,
    COUNT(DISTINCT we.id) FILTER (WHERE we.status = 'delivered') as successful_deliveries,
    COUNT(DISTINCT we.id) FILTER (WHERE we.status = 'failed') as failed_deliveries
FROM partners p
LEFT JOIN partner_api_keys pak ON p.id = pak.partner_id
LEFT JOIN partner_scopes ps ON p.id = ps.partner_id
LEFT JOIN webhooks w ON p.id = w.partner_id
LEFT JOIN webhook_events we ON w.id = we.webhook_id
GROUP BY p.id;

-- =============================================================================
-- COMMENTS FOR DOCUMENTATION
-- =============================================================================

COMMENT ON TABLE users IS 'User accounts for the marketplace platform supporting both individual and business users';
COMMENT ON TABLE categories IS 'Hierarchical product/service categories with parent-child relationships';
COMMENT ON TABLE listings IS 'Marketplace listings for products and services with comprehensive metadata';
COMMENT ON TABLE listing_attributes IS 'Flexible key-value attributes for listings';
COMMENT ON TABLE listing_images IS 'Image gallery for listings with metadata and ordering';
COMMENT ON TABLE partners IS 'External partners integrating via API with subscription management';
COMMENT ON TABLE partner_api_keys IS 'API authentication keys for partner integrations';
COMMENT ON TABLE partner_scopes IS 'Permission scopes granted to partners';
COMMENT ON TABLE reviews IS 'User reviews for listings and transactions with rating system (1-5)';
COMMENT ON TABLE transactions IS 'Purchase transactions with comprehensive payment and delivery tracking';
COMMENT ON TABLE webhooks IS 'Webhook configurations for real-time partner notifications';
COMMENT ON TABLE webhook_events IS 'Webhook delivery attempts and status tracking';

COMMENT ON COLUMN users.user_type IS 'Type of user account: individual, business, or admin';
COMMENT ON COLUMN users.business_type IS 'Legal structure for business accounts';
COMMENT ON COLUMN users.status IS 'Account status: active, inactive, suspended, pending_verification';
COMMENT ON COLUMN users.gender IS 'Gender: male, female, other, prefer_not_to_say';
COMMENT ON COLUMN listings.condition_type IS 'Physical condition: new, like_new, good, fair, poor, refurbished, used';
COMMENT ON COLUMN listings.listing_type IS 'Type of offering: product, service, digital, ticket, or rental';
COMMENT ON COLUMN listings.status IS 'Listing status: draft, active, sold, inactive, expired, pending_approval, rejected';
COMMENT ON COLUMN partners.status IS 'Partner status: active, inactive, suspended, pending_approval';
COMMENT ON COLUMN partners.environment IS 'Environment: sandbox, staging, production';
COMMENT ON COLUMN partners.subscription_tier IS 'Subscription tier: basic, standard, premium, enterprise';
COMMENT ON COLUMN transactions.transaction_status IS 'Overall status: pending, confirmed, processing, completed, disputed, cancelled, refunded';
COMMENT ON COLUMN transactions.payment_status IS 'Payment status: pending, processing, completed, failed, refunded, cancelled';
COMMENT ON COLUMN transactions.delivery_status IS 'Delivery status: pending, processing, shipped, delivered, failed, returned';
COMMENT ON COLUMN transactions.payment_method IS 'Payment method: card, bank_transfer, mobile_money, cash, crypto, wallet';
COMMENT ON COLUMN reviews.rating IS 'Rating from 1 to 5 stars (CHECK constraint enforced)';

-- =============================================================================
-- MIGRATION SUMMARY
-- =============================================================================
-- Total tables created: 12
--   - users, categories, listings, listing_attributes, listing_images
--   - partners, partner_api_keys, partner_scopes
--   - transactions, reviews, webhooks, webhook_events
-- 
-- Total indexes created: 60+
-- Total constraints and checks: 30+
-- Views created: 2
-- Triggers created: 7
-- 
-- All enumerations enforced via CHECK constraints (no ENUM types)
-- All foreign keys properly defined with appropriate ON DELETE actions
-- Numeric precision: price NUMERIC(15,2), latitude NUMERIC(10,8), longitude NUMERIC(11,8)
-- =============================================================================
