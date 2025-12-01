# Linka B2B API Documentation

## Overview

The Linka B2B API provides a comprehensive platform for businesses to integrate with the Linka marketplace, enabling seamless collaboration between cargo transporters, wholesale stores, ecommerce platforms, delivery services, and other B2B ventures.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Authentication](#authentication)
3. [API Reference](#api-reference)
4. [Business Type Integration Guides](#business-type-integration-guides)
5. [Rate Limiting](#rate-limiting)
6. [Webhooks](#webhooks)
7. [Error Handling](#error-handling)
8. [SDKs and Code Examples](#sdks-and-code-examples)
9. [Testing and Sandbox](#testing-and-sandbox)
10. [Support and Contact](#support-and-contact)

## Getting Started

### Base URL
```
Production: https://api.linka.com/v1/partners
Sandbox: https://sandbox-api.linka.com/v1/partners
```

### API Version
Current API version: `v1`

### Content Type
All API requests and responses use JSON format:
```
Content-Type: application/json
```

## Authentication

### API Key Authentication

The B2B API uses API key authentication. You must include your API key in the request header:

```http
X-API-Key: your_api_key_here
```

### Getting Your API Key

1. **Register as a Partner**: Submit a partner registration request
2. **Verify Your Business**: Complete business verification process
3. **Receive API Keys**: Get production and development API keys
4. **Configure Webhooks**: Set up webhooks for real-time notifications

### API Key Types

| Environment | Description | Rate Limit | Daily Limit |
|-------------|-------------|------------|-------------|
| Development | Testing and integration | 60/min | 1,000 |
| Production | Live business operations | Varies by tier | Varies by tier |

### Rate Limits by Subscription Tier

| Tier | Requests/Minute | Burst Capacity | Daily Limit |
|------|----------------|----------------|-------------|
| Free | 60 | 100 | 1,000 |
| Basic | 120 | 200 | 5,000 |
| Professional | 300 | 500 | 25,000 |
| Enterprise | 1,000 | 1,500 | 100,000 |

## API Reference

### Partner Management

#### Register a New Partner

Register your business as a partner on the Linka platform.

**Endpoint:**
```http
POST /api/v1/partners/register
```

**Request Body:**
```json
{
  "businessName": "Acme Logistics Ltd",
  "businessType": "CARGO_TRANSPORT",
  "contactEmail": "contact@acmelogistics.com",
  "contactPhone": "+256701234567",
  "description": "Professional cargo transportation services across East Africa",
  "website": "https://acmelogistics.com",
  "address": "Plot 123, Industrial Road",
  "city": "Kampala",
  "district": "Kampala",
  "country": "Uganda",
  "taxId": "TAX123456789",
  "businessLicense": "BL987654321",
  "timezone": "Africa/Kampala",
  "preferredLanguage": "en",
  "integrationConfig": {
    "autoApproveListings": false,
    "enableBulkOperations": true,
    "enableRealTimeSync": true,
    "customSettings": {
      "trackingEnabled": true,
      "notificationEmail": "ops@acmelogistics.com"
    }
  },
  "requestedScopes": [
    "listings:read",
    "cargo:tracking",
    "delivery:read"
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 12345,
    "businessName": "Acme Logistics Ltd",
    "businessType": "CARGO_TRANSPORT",
    "contactEmail": "contact@acmelogistics.com",
    "status": "PENDING_VERIFICATION",
    "subscriptionTier": "BASIC",
    "apiVersion": "v1",
    "createdAt": "2024-01-15T10:30:00Z"
  },
  "message": "Partner registered successfully",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Get Partner Profile

Retrieve your partner profile information.

**Endpoint:**
```http
GET /api/v1/partners/{partnerId}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 12345,
    "businessName": "Acme Logistics Ltd",
    "businessType": "CARGO_TRANSPORT",
    "contactEmail": "contact@acmelogistics.com",
    "status": "ACTIVE",
    "subscriptionTier": "BASIC",
    "rateLimitPerMinute": 120,
    "burstCapacity": 200,
    "maxApiCallsPerDay": 5000,
    "apiCallsToday": 234,
    "webhookEnabled": true,
    "timezone": "Africa/Kampala",
    "statistics": {
      "totalApiCalls": 15420,
      "successfulApiCalls": 15123,
      "failedApiCalls": 297,
      "successRate": 98.1,
      "activeApiKeys": 2,
      "activeWebhooks": 3
    }
  }
}
```

### API Key Management

#### Create API Key

Create a new API key for your partner account.

**Endpoint:**
```http
POST /api/v1/partners/{partnerId}/api-keys
```

**Request Body:**
```json
{
  "keyName": "Production API Key",
  "environment": "PRODUCTION",
  "description": "Main production API key for live operations",
  "rateLimitPerMinute": 120,
  "maxRequestsPerDay": 5000,
  "expiresAt": "2024-12-31T23:59:59Z",
  "allowedIPs": ["192.168.1.100", "203.0.113.50"]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 98765,
    "keyName": "Production API Key",
    "apiKey": "lnka_prod_eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "maskedApiKey": "lnka_prod_***1234",
    "environment": "PRODUCTION",
    "description": "Main production API key for live operations",
    "rateLimitPerMinute": 120,
    "maxRequestsPerDay": 5000,
    "active": true,
    "createdAt": "2024-01-15T10:35:00Z"
  },
  "message": "API key created successfully"
}
```

**⚠️ Important:** Save the `apiKey` value immediately - it won't be shown again.

#### Get API Key Usage

Retrieve usage statistics for an API key.

**Endpoint:**
```http
GET /api/v1/partners/{partnerId}/api-keys/{apiKeyId}/usage
```

**Response:**
```json
{
  "success": true,
  "data": {
    "maskedApiKey": "lnka_prod_***1234",
    "environment": "PRODUCTION",
    "totalUsage": 15420,
    "requestsToday": 234,
    "lastUsedAt": "2024-01-15T10:29:00Z",
    "rateLimitPerMinute": 120,
    "maxRequestsPerDay": 5000,
    "usagePercentage": 4.68,
    "withinLimits": true,
    "endpointUsage": {
      "GET /api/v1/listings": 150,
      "POST /api/v1/transactions": 75,
      "GET /api/v1/users": 9
    }
  }
}
```

### Webhook Management

#### Create Webhook

Set up a webhook to receive real-time notifications.

**Endpoint:**
```http
POST /api/v1/partners/{partnerId}/webhooks
```

**Request Body:**
```json
{
  "webhookName": "Order Status Notifications",
  "endpointUrl": "https://your-domain.com/webhooks/orders",
  "eventTypes": [
    "listing.created",
    "transaction.created",
    "transaction.completed",
    "delivery.completed"
  ],
  "description": "Webhook for receiving order and delivery status updates",
  "retryAttempts": 3,
  "timeoutSeconds": 30,
  "filters": {
    "categories": ["Electronics", "Fashion"],
    "minOrderValue": 50000
  },
  "headers": {
    "X-Custom-Header": "your-custom-value"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 54321,
    "webhookName": "Order Status Notifications",
    "endpointUrl": "https://your-domain.com/webhooks/orders",
    "eventTypes": [
      "listing.created",
      "transaction.created",
      "transaction.completed",
      "delivery.completed"
    ],
    "status": "ACTIVE",
    "retryAttempts": 3,
    "timeoutSeconds": 30,
    "successRate": 100.0,
    "totalDeliveries": 0,
    "successfulDeliveries": 0,
    "active": true,
    "createdAt": "2024-01-15T10:40:00Z"
  },
  "message": "Webhook created successfully"
}
```

#### Test Webhook

Test your webhook endpoint to ensure it's working correctly.

**Endpoint:**
```http
POST /api/v1/partners/{partnerId}/webhooks/{webhookId}/test
```

**Response:**
```json
{
  "success": true,
  "data": null,
  "message": "Webhook test completed successfully"
}
```

### Public Endpoints

#### Get Rate Limit Status

Check your current rate limit status.

**Endpoint:**
```http
GET /api/v1/partners/public/rate-limit
```

**Headers:**
```http
X-API-Key: your_api_key_here
```

**Response:**
```json
{
  "success": true,
  "data": {
    "requestsPerMinute": 120,
    "burstCapacity": 200,
    "requestsThisMinute": 15,
    "remainingRequestsThisMinute": 105,
    "resetTimeInSeconds": 45,
    "rateLimited": false,
    "limitType": "API_KEY"
  }
}
```

## Business Type Integration Guides

### Cargo Transporters

Cargo transporters can integrate to provide logistics and delivery services.

#### Key Features:
- Real-time shipment tracking
- Delivery status updates
- Route optimization
- Fleet management integration

#### Recommended Scopes:
```
listings:read - View product listings for delivery
cargo:tracking - Track shipments
delivery:read - Read delivery information
tracking:read - Read tracking information
```

#### Example Integration:
```javascript
// Example: Update delivery status
const response = await fetch('https://api.linka.com/v1/partners/public/profile', {
  headers: {
    'X-API-Key': 'your_api_key_here',
    'Content-Type': 'application/json'
  }
});

const partner = await response.json();
// Use partner information for delivery routing
```

### Wholesale Stores

Wholesale stores can integrate for bulk inventory management and B2B transactions.

#### Key Features:
- Bulk listing management
- Inventory synchronization
- B2B pricing
- Order fulfillment automation

#### Recommended Scopes:
```
listings:read - View current market listings
listings:write - Create/update bulk listings
inventory:read - Read inventory levels
inventory:write - Update inventory
wholesale:bulk - Bulk operations
stock:sync - Synchronize stock levels
```

#### Example Integration:
```python
# Example: Bulk update inventory
import requests

api_key = "your_api_key_here"
headers = {
    "X-API-Key": api_key,
    "Content-Type": "application/json"
}

# Update inventory for multiple products
inventory_updates = [
    {"productId": "PROD001", "quantity": 500, "price": 15000},
    {"productId": "PROD002", "quantity": 300, "price": 25000},
    {"productId": "PROD003", "quantity": 750, "price": 8500}
]

for update in inventory_updates:
    response = requests.put(
        f"https://api.linka.com/v1/partners/{partner_id}/inventory",
        json=update,
        headers=headers
    )
    print(f"Updated {update['productId']}: {response.status_code}")
```

### E-commerce Platforms

E-commerce platforms can sync product catalogs and manage orders through the API.

#### Key Features:
- Product catalog synchronization
- Order management
- Payment processing
- Inventory tracking
- Real-time stock updates

#### Recommended Scopes:
```
listings:read - Sync product catalogs
listings:write - Create/update products
listings:bulk - Bulk product management
orders:read - Read customer orders
orders:write - Process orders
payments:read - Check payment status
payments:write - Process payments
ecommerce:sync - E-commerce synchronization
```

#### Example Integration:
```php
<?php
// Example: E-commerce product synchronization
class LinkaEcommerceSync {
    private $apiKey;
    private $partnerId;
    private $baseUrl = "https://api.linka.com/v1/partners";
    
    public function syncProducts($products) {
        foreach ($products as $product) {
            $response = $this->createListing($product);
            if ($response['success']) {
                echo "Synced product: {$product['name']}\n";
            } else {
                echo "Failed to sync: {$product['name']} - {$response['message']}\n";
            }
        }
    }
    
    private function createListing($product) {
        $payload = [
            "title" => $product['name'],
            "description" => $product['description'],
            "price" => $product['price'],
            "categoryId" => $product['category_id'],
            "quantityAvailable" => $product['stock'],
            "images" => $product['images']
        ];
        
        $response = $this->makeRequest('POST', "/{$this->partnerId}/listings", $payload);
        return $response;
    }
    
    private function makeRequest($method, $endpoint, $data = null) {
        $url = $this->baseUrl . $endpoint;
        $headers = [
            'X-API-Key: ' . $this->apiKey,
            'Content-Type: application/json'
        ];
        
        $context = stream_context_create([
            'http' => [
                'method' => $method,
                'header' => implode("\r\n", $headers),
                'content' => $data ? json_encode($data) : null
            ]
        ]);
        
        $result = file_get_contents($url, false, $context);
        return json_decode($result, true);
    }
}
?>
```

### Delivery Services

Delivery services can integrate for real-time tracking and delivery management.

#### Key Features:
- Real-time location tracking
- Delivery route optimization
- Customer notifications
- Delivery status updates
- Proof of delivery

#### Recommended Scopes:
```
delivery:read - Read delivery information
delivery:write - Update delivery status
tracking:read - Read tracking information
orders:read - Read order information
delivery:management - Manage deliveries
```

#### Example Integration:
```java
// Example: Delivery status update
@RestTemplate restTemplate = new RestTemplate();

public void updateDeliveryStatus(String deliveryId, String status, String location) {
    String url = "https://api.linka.com/v1/partners/{partnerId}/deliveries/{deliveryId}";
    
    Map<String, Object> payload = Map.of(
        "status", status,
        "location", location,
        "timestamp", LocalDateTime.now().toString()
    );
    
    HttpHeaders headers = new HttpHeaders();
    headers.set("X-API-Key", apiKey);
    headers.setContentType(MediaType.APPLICATION_JSON);
    
    HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);
    
    try {
        ResponseEntity<Map> response = restTemplate.exchange(
            url, HttpMethod.PUT, entity, Map.class, partnerId, deliveryId
        );
        
        if (response.getStatusCode().is2xxSuccessful()) {
            System.out.println("Delivery status updated successfully");
        }
    } catch (Exception e) {
        System.err.println("Failed to update delivery status: " + e.getMessage());
    }
}
```

## Rate Limiting

### Understanding Rate Limits

Rate limits are applied per API key and reset every minute. The system uses a token bucket algorithm:

- **Requests per minute**: Maximum number of requests allowed per minute
- **Burst capacity**: Maximum number of requests that can be made in a short burst
- **Daily limit**: Maximum number of requests per day

### Rate Limit Headers

All API responses include rate limiting headers:

```http
X-RateLimit-Limit: 120
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642245678
X-RateLimit-Type: API_KEY
```

### Handling Rate Limits

When you exceed rate limits, you'll receive a `429 Too Many Requests` response:

```json
{
  "error": "RATE_LIMIT_EXCEEDED",
  "message": "Rate limit exceeded. Try again in 45 seconds.",
  "limit": 120,
  "resetTime": 1642245678
}
```

**Recommended approach:**
1. Check `X-RateLimit-Remaining` header
2. Implement exponential backoff
3. Use webhooks instead of polling when possible

### Rate Limit Best Practices

1. **Monitor your usage**: Regularly check rate limit status
2. **Use webhooks**: Reduce API calls by using webhooks for real-time updates
3. **Cache responses**: Cache frequently accessed data
4. **Batch operations**: Use bulk endpoints when available
5. **Implement backoff**: Add retry logic with exponential backoff

## Webhooks

### Webhook Events

The system supports the following webhook events:

| Event Type | Description | Data Included |
|------------|-------------|---------------|
| `listing.created` | New listing created | Listing details, seller info |
| `listing.updated` | Listing updated | Updated listing data |
| `listing.status_changed` | Listing status changed | Old/new status, reason |
| `transaction.created` | New transaction | Transaction details, buyer/seller |
| `transaction.completed` | Transaction completed | Payment info, delivery status |
| `transaction.cancelled` | Transaction cancelled | Cancellation reason |
| `payment.completed` | Payment processed | Payment details |
| `delivery.scheduled` | Delivery scheduled | Delivery details, tracking info |
| `delivery.completed` | Delivery completed | Proof of delivery |

### Webhook Security

Webhooks are secured using HMAC-SHA256 signatures:

```http
X-Webhook-Signature: sha256=abcdef123456...
X-Webhook-Event: transaction.completed
X-Webhook-Timestamp: 2024-01-15T10:30:00Z
```

**Verification example:**
```python
import hmac
import hashlib

def verify_webhook_signature(payload, signature, secret):
    expected_signature = hmac.new(
        secret.encode('utf-8'),
        payload.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()
    
    return hmac.compare_digest(f"sha256={expected_signature}", signature)
```

### Webhook Retry Logic

Failed webhooks are retried using exponential backoff:

1. **First attempt**: Immediate
2. **Second attempt**: 1 second delay
3. **Third attempt**: 2 seconds delay
4. **Fourth attempt**: 4 seconds delay
5. **Fifth attempt**: 8 seconds delay

### Webhook Payload Example

```json
{
  "event": "transaction.completed",
  "timestamp": "2024-01-15T10:30:00Z",
  "webhook_id": 54321,
  "partner_id": 12345,
  "data": {
    "transactionId": "TXN789012",
    "buyer": {
      "id": 67890,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "seller": {
      "id": 54321,
      "name": "Acme Store",
      "email": "store@acme.com"
    },
    "items": [
      {
        "listingId": 123456,
        "title": "Wireless Headphones",
        "quantity": 2,
        "price": 150000
      }
    ],
    "totalAmount": 300000,
    "currency": "UGX",
    "paymentMethod": "mobile_money",
    "deliveryAddress": {
      "street": "Plot 123, Main Street",
      "city": "Kampala",
      "district": "Kampala"
    }
  }
}
```

## Error Handling

### HTTP Status Codes

| Code | Description | Action Required |
|------|-------------|-----------------|
| 200 | Success | None |
| 201 | Created | None |
| 400 | Bad Request | Fix request data |
| 401 | Unauthorized | Check API key |
| 403 | Forbidden | Check permissions |
| 404 | Not Found | Verify endpoint/path |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Contact support |
| 503 | Service Unavailable | Retry later |

### Error Response Format

```json
{
  "success": false,
  "error": "VALIDATION_ERROR",
  "message": "The provided businessName is invalid",
  "errorCode": "INVALID_BUSINESS_NAME",
  "details": {
    "field": "businessName",
    "reason": "Business name must be between 2 and 200 characters"
  },
  "timestamp": "2024-01-15T10:30:00Z",
  "path": "/api/v1/partners/register"
}
```

### Common Error Codes

| Error Code | Description | Solution |
|------------|-------------|----------|
| `INVALID_API_KEY` | API key is invalid or expired | Check your API key |
| `RATE_LIMIT_EXCEEDED` | Rate limit exceeded | Wait and retry |
| `PARTNER_SUSPENDED` | Partner account suspended | Contact support |
| `SCOPE_NOT_GRANTED` | Required scope not granted | Request scope approval |
| `WEBHOOK_FAILED` | Webhook delivery failed | Check webhook URL |
| `VALIDATION_ERROR` | Request data validation failed | Fix request data |

### Error Handling Best Practices

1. **Always check response status codes**
2. **Implement proper error logging**
3. **Use exponential backoff for retries**
4. **Monitor webhook delivery success rates**
5. **Validate webhook signatures**
6. **Handle network timeouts gracefully**

## SDKs and Code Examples

### JavaScript/Node.js SDK

```javascript
class LinkaB2BClient {
    constructor(apiKey, partnerId, options = {}) {
        this.apiKey = apiKey;
        this.partnerId = partnerId;
        this.baseUrl = options.baseUrl || 'https://api.linka.com/v1/partners';
    }
    
    async makeRequest(endpoint, method = 'GET', data = null) {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = {
            'X-API-Key': this.apiKey,
            'Content-Type': 'application/json'
        };
        
        const config = {
            method,
            headers
        };
        
        if (data) {
            config.body = JSON.stringify(data);
        }
        
        const response = await fetch(url, config);
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(`API Error: ${result.message || 'Unknown error'}`);
        }
        
        return result;
    }
    
    // Partner profile methods
    async getProfile() {
        return this.makeRequest(`/${this.partnerId}`);
    }
    
    async updateProfile(data) {
        return this.makeRequest(`/${this.partnerId}`, 'PUT', data);
    }
    
    // API key methods
    async createApiKey(data) {
        return this.makeRequest(`/${this.partnerId}/api-keys`, 'POST', data);
    }
    
    async getApiKeyUsage(apiKeyId) {
        return this.makeRequest(`/${this.partnerId}/api-keys/${apiKeyId}/usage`);
    }
    
    // Webhook methods
    async createWebhook(data) {
        return this.makeRequest(`/${this.partnerId}/webhooks`, 'POST', data);
    }
    
    async testWebhook(webhookId) {
        return this.makeRequest(`/${this.partnerId}/webhooks/${webhookId}/test`, 'POST');
    }
}

// Usage example
const client = new LinkaB2BClient('your_api_key', 'your_partner_id');

// Get partner profile
const profile = await client.getProfile();
console.log('Partner profile:', profile);

// Create API key
const newApiKey = await client.createApiKey({
    keyName: 'My API Key',
    environment: 'PRODUCTION',
    description: 'Production API key'
});
console.log('New API key:', newApiKey);
```

### Python SDK

```python
import requests
import time
from typing import Dict, List, Optional

class LinkaB2BClient:
    def __init__(self, api_key: str, partner_id: str, base_url: str = "https://api.linka.com/v1/partners"):
        self.api_key = api_key
        self.partner_id = partner_id
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({
            'X-API-Key': api_key,
            'Content-Type': 'application/json'
        })
    
    def _make_request(self, endpoint: str, method: str = 'GET', data: Optional[Dict] = None) -> Dict:
        url = f"{self.base_url}{endpoint}"
        
        try:
            if method == 'GET':
                response = self.session.get(url)
            elif method == 'POST':
                response = self.session.post(url, json=data)
            elif method == 'PUT':
                response = self.session.put(url, json=data)
            elif method == 'DELETE':
                response = self.session.delete(url)
            else:
                raise ValueError(f"Unsupported method: {method}")
            
            response.raise_for_status()
            return response.json()
            
        except requests.exceptions.RequestException as e:
            print(f"API request failed: {e}")
            if hasattr(e, 'response') and e.response is not None:
                error_data = e.response.json()
                raise Exception(f"API Error: {error_data.get('message', 'Unknown error')}")
            raise
    
    # Partner methods
    def get_profile(self) -> Dict:
        return self._make_request(f"/{self.partner_id}")
    
    def update_profile(self, data: Dict) -> Dict:
        return self._make_request(f"/{self.partner_id}", 'PUT', data)
    
    # API key methods
    def create_api_key(self, data: Dict) -> Dict:
        return self._make_request(f"/{self.partner_id}/api-keys", 'POST', data)
    
    def get_api_key_usage(self, api_key_id: str) -> Dict:
        return self._make_request(f"/{self.partner_id}/api-keys/{api_key_id}/usage")
    
    # Webhook methods
    def create_webhook(self, data: Dict) -> Dict:
        return self._make_request(f"/{self.partner_id}/webhooks", 'POST', data)
    
    def test_webhook(self, webhook_id: str) -> Dict:
        return self._make_request(f"/{self.partner_id}/webhooks/{webhook_id}/test", 'POST')

# Usage example
if __name__ == "__main__":
    client = LinkaB2BClient('your_api_key', 'your_partner_id')
    
    # Get partner profile
    profile = client.get_profile()
    print(f"Partner: {profile['data']['businessName']}")
    
    # Create webhook
    webhook_data = {
        'webhookName': 'Order Updates',
        'endpointUrl': 'https://your-domain.com/webhooks/orders',
        'eventTypes': ['transaction.created', 'transaction.completed']
    }
    
    webhook = client.create_webhook(webhook_data)
    print(f"Webhook created: {webhook['data']['id']}")
```

## Testing and Sandbox

### Sandbox Environment

Use the sandbox environment for testing your integration:

```
Sandbox URL: https://sandbox-api.linka.com/v1/partners
```

### Test API Keys

Sandbox API keys are available for testing. Contact our support team to get test credentials.

### Testing Webhooks

For testing webhooks locally, use tools like:

- **ngrok**: Expose your local server to the internet
- **requestbin.com**: Inspect webhook requests
- **webhook.site**: Test webhook endpoints

### Test Data

The sandbox environment provides realistic test data:

- **Test Partners**: Various business types for testing
- **Test Listings**: Sample product catalog
- **Test Transactions**: Mock order and payment data
- **Test Users**: Sample user accounts

### Integration Testing Checklist

- [ ] API key authentication works
- [ ] Rate limiting is handled properly
- [ ] Webhook delivery is successful
- [ ] Error handling is implemented
- [ ] Retry logic works for failed requests
- [ ] Data validation is working
- [ ] Performance meets requirements

## Support and Contact

### Technical Support

- **Email**: api-support@linka.com
- **Documentation**: https://docs.linka.com/b2b
- **Status Page**: https://status.linka.com

### Business Development

- **Email**: partnerships@linka.com
- **Phone**: +256 700 123 456

### Community

- **Slack**: Join our developer community
- **Forum**: https://community.linka.com
- **GitHub**: https://github.com/linka/b2b-sdk

### Support Hours

- **Technical Support**: 24/7
- **Business Support**: Monday-Friday, 8:00 AM - 6:00 PM (EAT)
- **Emergency**: For production issues, call +256 700 123 456

---

**Last Updated:** January 15, 2024  
**API Version:** v1  
**Document Version:** 1.0