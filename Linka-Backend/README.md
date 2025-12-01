# Linka Backend

A comprehensive Spring Boot backend application for the Linka marketplace platform. This backend provides RESTful APIs for user management, listings, categories, mobile money integration, and B2B partner services.

## Features

- **RESTful API Architecture** with Spring Boot 3.x
- **User Authentication & Authorization** with JWT tokens
- **Listing Management** with image upload support
- **Category System** with hierarchical structure
- **Mobile Money Integration** for payments
- **B2B Partner Management** with API keys and webhooks
- **File Upload** capabilities
- **Database Integration** with PostgreSQL
- **Caching** with Redis
- **Health Monitoring** with Spring Boot Actuator
- **Security** with Spring Security and JWT
- **Rate Limiting** and request throttling
- **Structured Logging** and monitoring
- **Production Ready** with Docker support

## Tech Stack

- **Framework**: Spring Boot 3.x
- **Language**: Java 17+
- **Database**: PostgreSQL with JPA/Hibernate
- **Cache**: Redis
- **Authentication**: JWT with Spring Security
- **Build Tool**: Maven
- **Container**: Docker with multi-stage builds
- **Monitoring**: Spring Boot Actuator with Prometheus metrics
- **API Documentation**: SpringDoc OpenAPI 3
- **Testing**: JUnit 5, Mockito, TestContainers

## Project Structure

```
src/main/java/com/linka/backend/
├── config/                   # Configuration classes
│   ├── SecurityConfig.java   # Spring Security configuration
│   ├── JwtUtil.java          # JWT utility functions
│   ├── EnhancedSecurityConfig.java # Enhanced security features
│   ├── PartnerSecurityConfig.java  # B2B partner security
│   ├── RateLimitService.java # Rate limiting implementation
│   ├── LinkACachingService.java   # Redis caching service
│   ├── PerformanceOptimizationConfig.java # Performance configs
│   └── ComprehensiveHealthChecker.java # Health monitoring
├── controller/               # REST API controllers
│   ├── AuthController.java   # Authentication endpoints
│   ├── ListingController.java # Listing management
│   ├── CategoryController.java # Category management
│   ├── PartnerController.java # B2B partner management
│   ├── MobileMoneyController.java # Payment processing
│   ├── FileUploadController.java # File upload handling
│   └── HealthController.java # Health check endpoints
├── dto/                      # Data Transfer Objects
│   ├── AuthDtos.java         # Authentication DTOs
│   ├── PartnerDTOs.java      # B2B partner DTOs
│   ├── ListingCreateRequest.java # Listing creation
│   └── ProfileUpdateRequest.java # User profile updates
├── entity/                   # JPA entities
│   ├── User.java             # User entity
│   ├── Listing.java          # Listing entity
│   ├── Category.java         # Category entity
│   ├── Partner.java          # B2B partner entity
│   ├── PartnerAPIKey.java    # API key entity
│   ├── Webhook.java          # Webhook configuration
│   ├── Transaction.java      # Payment transaction
│   └── Review.java           # Review system
├── repository/               # JPA repositories
│   ├── UserRepository.java   # User data access
│   ├── ListingRepository.java # Listing data access
│   ├── CategoryRepository.java # Category data access
│   └── PartnerRepository.java # Partner data access
└── service/                  # Business logic services
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout
- `POST /api/v1/auth/refresh` - Refresh JWT token
- `GET /api/v1/auth/profile` - Get user profile

### Listings
- `GET /api/v1/listings` - Get paginated listings
- `GET /api/v1/listings/featured` - Get featured listings
- `GET /api/v1/listings/latest` - Get latest listings
- `GET /api/v1/listings/search` - Search listings
- `POST /api/v1/listings` - Create new listing
- `GET /api/v1/listings/{id}` - Get listing details
- `PUT /api/v1/listings/{id}` - Update listing
- `DELETE /api/v1/listings/{id}` - Delete listing

### Categories
- `GET /api/v1/categories` - Get all categories
- `GET /api/v1/categories/active` - Get active categories
- `GET /api/v1/categories/popular` - Get popular categories
- `GET /api/v1/categories/featured` - Get featured categories
- `POST /api/v1/categories` - Create category
- `PUT /api/v1/categories/{id}` - Update category

### B2B Partners
- `POST /api/v1/partners/register` - Register as partner
- `GET /api/v1/partners/{id}` - Get partner profile
- `PUT /api/v1/partners/{id}` - Update partner profile
- `GET /api/v1/partners/{id}/api-keys` - Get partner API keys
- `POST /api/v1/partners/{id}/api-keys` - Create API key
- `DELETE /api/v1/partners/{id}/api-keys/{keyId}` - Revoke API key
- `GET /api/v1/partners/{id}/webhooks` - Get partner webhooks
- `POST /api/v1/partners/{id}/webhooks` - Create webhook
- `PUT /api/v1/partners/{id}/webhooks/{webhookId}` - Update webhook
- `DELETE /api/v1/partners/{id}/webhooks/{webhookId}` - Delete webhook

### Mobile Money
- `POST /api/v1/mobile-money/mtn` - MTN mobile money payment
- `POST /api/v1/mobile-money/airtel` - Airtel mobile money payment
- `POST /api/v1/mobile-money/mula` - Mula mobile money payment
- `GET /api/v1/mobile-money/status/{transactionId}` - Get transaction status

### File Upload
- `POST /api/v1/upload/image` - Upload image files
- `POST /api/v1/upload/listing-image` - Upload listing images
- `GET /api/v1/upload/files/{filename}` - Retrieve uploaded files

### Health & Monitoring
- `GET /actuator/health` - Application health check
- `GET /actuator/prometheus` - Prometheus metrics
- `GET /actuator/metrics` - Application metrics
- `GET /actuator/info` - Application information

## Getting Started

### Prerequisites

- Java 17 or higher
- Maven 3.8+
- PostgreSQL 14+
- Redis 6+
- Docker (optional, for containerized deployment)

### Installation

1. **Clone the repository**:
```bash
git clone <repository-url>
cd Linka-Backend
```

2. **Configure environment variables**:
```bash
cp .env.example .env
```

3. **Update database configuration** in `application.yml` or environment variables

4. **Run the application**:
```bash
./mvnw spring-boot:run
```

### Development Mode

```bash
# Run with development profile
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev

# Run with hot reload
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev -Dspring.devtools.restart.enabled=true
```

### Production Build

```bash
# Build the application
./mvnw clean package -DskipTests

# Run the JAR file
java -jar target/linka-backend-*.jar
```

## Railway Deployment

### Overview
This guide provides step-by-step instructions for deploying the LinkA Backend to Railway.

### Prerequisites
- Railway account (sign up at [railway.app](https://railway.app))
- GitHub repository with your code
- Railway CLI installed (`npm install -g @railway/cli`)

### Deployment Steps

#### 1. Connect Repository to Railway
```bash
# Login to Railway
railway login

# Link your project
railway link

# Deploy from current directory
railway up
```

#### 2. Environment Variables Configuration
Set the following environment variables in Railway dashboard or CLI:

##### Required Variables
```bash
# Core Application
PORT=8080
SPRING_PROFILES_ACTIVE=prod
APP_NAME=linka-backend

# Database Configuration (PostgreSQL)
DB_URL=jdbc:postgresql://postgres.linka.internal:5432/linka_prod
DB_USERNAME=linka_prod_user
DB_PASSWORD=G7!vR9q$2zX@Lm#4pT8wYk^1sB

# JWT Security
JWT_SECRET=<generate-strong-secret-using-powershell-script>

# Redis Configuration
REDIS_HOST=redis.linka.internal
REDIS_PORT=6379
REDIS_PASSWORD=<your-redis-password>
REDIS_DATABASE=0

# Email Configuration
SMTP_HOST=smtp.yourdomain.com
SMTP_PORT=587
SMTP_USERNAME=noreply@linka.com
SMTP_PASSWORD=<your-smtp-password>
EMAIL_ENABLED=true

# CORS Configuration (update with your actual domains)
CORS_ORIGINS=https://your-app.vercel.app,https://your-domain.com
FRONTEND_URLS=https://your-app.vercel.app,https://your-domain.com

# Logging Configuration
LOG_LEVEL=WARN
LOG_FILE_PATH=/var/log/linka/application.log
LOG_MAX_FILE_SIZE=100MB
LOG_MAX_HISTORY=30

# Mobile Money Configuration
MOBILE_MONEY_MTN_MIN=500
MOBILE_MONEY_MTN_MAX=5000000
MOBILE_MONEY_MTN_FEE=0.01
MOBILE_MONEY_AIRTEL_MIN=500
MOBILE_MONEY_AIRTEL_MAX=3000000
MOBILE_MONEY_AIRTEL_FEE=0.015
MOBILE_MONEY_MULA_MIN=1000
MOBILE_MONEY_MULA_MAX=2000000
MOBILE_MONEY_MULA_FEE=0.005

# Feature Flags
DEBUG_MODE=false
SPRING_DEVTOOLS_ENABLED=false
HEALTH_CHECK_ENABLED=true
JSON_LOGGING=true
RATE_LIMIT_ENABLED=true
RATE_LIMIT_REQUESTS_PER_MINUTE=60
RATE_LIMIT_BURST_CAPACITY=100

# Monitoring
PROMETHEUS_ENABLED=true
```

##### Set Variables via CLI
```bash
# Core variables
railway variables set PORT=8080
railway variables set SPRING_PROFILES_ACTIVE=prod
railway variables set APP_NAME=linka-backend

# Database variables
railway variables set DB_URL="jdbc:postgresql://postgres.linka.internal:5432/linka_prod"
railway variables set DB_USERNAME=linka_prod_user
railway variables set DB_PASSWORD="G7!vR9q$2zX@Lm#4pT8wYk^1sB"

# JWT Secret (generate using PowerShell script)
railway variables set JWT_SECRET="<your-generated-secret>"

# Add other variables...
```

#### 3. PostgreSQL Setup
If you don't have PostgreSQL set up yet:

##### Option A: Railway PostgreSQL Service
```bash
# Add PostgreSQL service to your Railway project
railway add postgresql

# Get connection details
railway variables
```

##### Option B: External PostgreSQL
Ensure your external PostgreSQL allows connections from Railway's IP ranges.

#### 4. Redis Setup
If you don't have Redis set up yet:

##### Option A: Railway Redis Service
```bash
# Add Redis service to your Railway project
railway add redis

# Get connection details
railway variables
```

##### Option B: External Redis
Ensure your external Redis allows connections from Railway's IP ranges.

#### 5. Build and Deploy
```bash
# Build the application
./mvnw clean package -DskipTests

# Deploy to Railway
railway up

# Check deployment status
railway status

# View logs
railway logs
```

#### 6. Health Check Verification
After deployment, verify the application is running:

```bash
# Check health endpoint
curl -f https://your-app.railway.app/actuator/health

# Check Prometheus metrics (if enabled)
curl -f https://your-app.railway.app/actuator/prometheus
```

### Configuration Files Created

#### 1. `railway.json`
- Railway-specific deployment configuration
- Build and start commands
- Health check settings

#### 2. `Dockerfile`
- Production-ready Docker image
- Non-root user for security
- JVM optimization for containers
- Health check endpoint

#### 3. `application-prod.yaml`
- Railway-optimized configuration
- Environment variable support
- Production logging and monitoring

## Environment Variables

### Database Configuration
```
DB_URL=jdbc:postgresql://localhost:5432/linka_dev
DB_USERNAME=linka_user
DB_PASSWORD=password
DB_DRIVER=org.postgresql.Driver
```

### Redis Configuration
```
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DATABASE=0
REDIS_TIMEOUT=2000
```

### JWT Configuration
```
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRATION=86400000
JWT_REFRESH_EXPIRATION=604800000
```

### Mobile Money Configuration
```
MOBILE_MONEY_MTN_MIN=500
MOBILE_MONEY_MTN_MAX=5000000
MOBILE_MONEY_MTN_FEE=0.01
MOBILE_MONEY_AIRTEL_MIN=500
MOBILE_MONEY_AIRTEL_MAX=3000000
MOBILE_MONEY_AIRTEL_FEE=0.015
MOBILE_MONEY_MULA_MIN=1000
MOBILE_MONEY_MULA_MAX=2000000
MOBILE_MONEY_MULA_FEE=0.005
```

### Rate Limiting
```
RATE_LIMIT_ENABLED=true
RATE_LIMIT_REQUESTS_PER_MINUTE=60
RATE_LIMIT_BURST_CAPACITY=100
```

### Email Configuration
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
EMAIL_ENABLED=true
```

## Security Features

### Authentication & Authorization
- **JWT-based authentication** with secure token management
- **Role-based access control** with user and admin roles
- **Partner-specific authentication** for B2B API access
- **Token refresh mechanism** for session management

### API Security
- **Rate limiting** to prevent abuse
- **CORS configuration** for frontend integration
- **Input validation** and sanitization
- **SQL injection prevention** with parameterized queries
- **XSS protection** with proper encoding

### Data Protection
- **Encrypted password storage** using BCrypt
- **Secure API key handling** for B2B partners
- **Webhook signature verification**
- **Environment variable protection**

### Security Headers
- **CSRF protection** for state-changing operations
- **Security headers** (HSTS, X-Frame-Options, etc.)
- **Content Security Policy** configuration

## Performance Optimization

### JVM Settings
- Memory management: `-Xms256m -Xmx1g`
- Garbage collector: G1 for better performance
- Container-aware memory management

### Database Optimization
- **Connection pooling** with HikariCP
- **Optimized queries** with proper indexing
- **Lazy loading** for entity relationships
- **Query optimization** with JPQL

### Caching Strategy
- **Redis caching** for frequently accessed data
- **Query result caching** for listings and categories
- **Session caching** for user authentication
- **Cache invalidation** strategies

### API Performance
- **Response compression** with GZIP
- **Pagination** for large datasets
- **Efficient data transfer** with DTOs
- **Asynchronous processing** for heavy operations

## Monitoring & Health Checks

### Health Monitoring
- **Application health checks** at `/actuator/health`
- **Database connectivity** monitoring
- **Redis connectivity** monitoring
- **External service** health checks

### Metrics & Monitoring
- **Prometheus metrics** at `/actuator/prometheus`
- **Application metrics** for performance monitoring
- **Custom business metrics** for analytics
- ** JVM metrics** for system monitoring

### Logging
- **Structured logging** with JSON format
- **Log levels** configured for production
- **Log rotation** and size management
- **Centralized logging** support

### Alerting
- **Health check failures** alerting
- **Performance degradation** detection
- **Error rate monitoring**
- **Resource usage** tracking

## Testing

### Unit Tests
```bash
# Run all unit tests
./mvnw test

# Run tests with coverage
./mvnw test jacoco:report
```

### Integration Tests
```bash
# Run integration tests
./mvnw test -Dspring.profiles.active=test
```

### Test Categories
- **Controller tests** for API endpoints
- **Service tests** for business logic
- **Repository tests** for data access
- **Security tests** for authentication

### Testcontainers
- **PostgreSQL test container** for integration tests
- **Redis test container** for caching tests
- **Isolated test environment**

## Troubleshooting

### Common Issues

#### Build Issues
```bash
# Clear Railway cache
railway deploy --detach

# Rebuild from scratch
railway up --detach
```

#### Runtime Issues
```bash
# Check application logs
railway logs

# Check environment variables
railway variables

# Test locally with production profile
./mvnw spring-boot:run -Dspring-boot.run.profiles=prod
```

#### Database Connection Issues
1. Verify PostgreSQL URL format: `jdbc:postgresql://host:port/database`
2. Check firewall rules for Railway IP ranges
3. Ensure database user has proper permissions

#### Redis Connection Issues
1. Verify Redis host and port
2. Check Redis authentication if password is set
3. Ensure Redis allows connections from Railway

#### Memory Issues
1. Monitor JVM memory usage
2. Adjust heap size if needed
3. Check for memory leaks in application

#### Performance Issues
1. Enable query logging for database issues
2. Check Redis cache hit rates
3. Monitor API response times
4. Review application metrics

### Debug Mode
```bash
# Enable debug logging
railway variables set LOG_LEVEL=DEBUG

# Enable Spring DevTools
railway variables set SPRING_DEVTOOLS_ENABLED=true
```

### Health Check Endpoints
```bash
# Basic health check
curl https://your-app.railway.app/actuator/health

# Detailed health information
curl https://your-app.railway.app/actuator/health?showDetails=true

# Prometheus metrics
curl https://your-app.railway.app/actuator/prometheus
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes and commit: `git commit -m 'Add new feature'`
4. Push to the branch: `git push origin feature/new-feature`
5. Submit a pull request

### Code Standards
- Follow Java coding conventions
- Write unit tests for new features
- Update API documentation
- Ensure security best practices

### Pull Request Process
1. Ensure all tests pass
2. Update documentation if needed
3. Add appropriate labels
4. Request review from maintainers

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository.

---

## API Documentation

### Authentication Flow

#### User Registration
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+256700123456"
}
```

#### User Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Response
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

### Partner Registration
```http
POST /api/v1/partners/register
Authorization: Bearer {token}
Content-Type: application/json

{
  "businessName": "Tech Solutions Ltd",
  "businessType": "CARGO_TRANSPORT",
  "businessEmail": "contact@techsolutions.com",
  "businessPhone": "+256700123456",
  "registrationNumber": "BUS123456",
  "businessAddress": {
    "street": "123 Business St",
    "city": "Kampala",
    "country": "Uganda"
  },
  "integrationPreferences": {
    "apiAccess": true,
    "webhookNotifications": true,
    "bulkOperations": false
  }
}
```

### API Key Management
```http
# Create API Key
POST /api/v1/partners/{partnerId}/api-keys
Authorization: Bearer {partnerToken}
Content-Type: application/json

{
  "name": "Production API Key",
  "environment": "PRODUCTION",
  "rateLimitPerMinute": 1000,
  "dailyRequestLimit": 50000,
  "scopes": ["LISTINGS_READ", "CATEGORIES_READ", "LISTINGS_WRITE"]
}

# Response
{
  "id": 1,
  "name": "Production API Key",
  "key": "lk_prod_abc123xyz...",
  "environment": "PRODUCTION",
  "rateLimitPerMinute": 1000,
  "dailyRequestLimit": 50000,
  "scopes": ["LISTINGS_READ", "CATEGORIES_READ", "LISTINGS_WRITE"],
  "status": "ACTIVE",
  "createdAt": "2023-12-01T10:00:00Z"
}
```

### Mobile Money Payment
```http
POST /api/v1/mobile-money/mtn
Content-Type: application/json

{
  "amount": 5000,
  "phoneNumber": "+256700123456",
  "referenceId": "ORDER123456",
  "description": "Purchase payment"
}
```

## Production Deployment Checklist

- [ ] Environment variables configured
- [ ] Database connection tested
- [ ] Redis connection verified
- [ ] JWT secrets generated and configured
- [ ] CORS origins configured for frontend
- [ ] SMTP settings configured for emails
- [ ] Mobile money credentials configured
- [ ] Rate limiting configured
- [ ] Logging levels set appropriately
- [ ] Health checks responding
- [ ] Prometheus metrics enabled
- [ ] SSL certificates configured
- [ ] Backup strategy implemented
- [ ] Monitoring alerts configured
- [ ] Load testing completed

This comprehensive backend provides a robust, scalable foundation for the LinkA marketplace platform with enterprise-grade features and production-ready deployment capabilities.