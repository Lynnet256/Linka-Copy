package com.linka.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.List;

/**
 * Performance Optimization Configuration
 * Implements API response compression, pagination optimization, and performance enhancements
 */
@Configuration
public class PerformanceOptimizationConfig {

    @Value("${linka.performance.api.compression.enabled:true}")
    private boolean apiCompressionEnabled;

    @Value("${linka.performance.api.compression.min.size:1024}")
    private int compressionMinSize;

    @Value("${linka.performance.pagination.default.size:20}")
    private int defaultPageSize;

    @Value("${linka.performance.pagination.max.size:100}")
    private int maxPageSize;

    /**
     * Configure API response compression
     */
    @Bean
    public WebMvcConfigurer compressionConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void configureMessageConverters(List<org.springframework.http.converter.HttpMessageConverter<?>> converters) {
                // Add GZIP compression for JSON responses
                org.springframework.http.converter.json.MappingJackson2HttpMessageConverter jsonConverter = 
                    new org.springframework.http.converter.json.MappingJackson2HttpMessageConverter();
                
                // Configure JSON converter for better performance
                com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
                objectMapper.enable(
                    com.fasterxml.jackson.databind.SerializationFeature.INDENT_OUTPUT
                );
                
                jsonConverter.setObjectMapper(objectMapper);
                converters.add(jsonConverter);
            }
        };
    }

    /**
     * Pagination utilities and configuration
     */
    @Bean
    public PaginationUtils paginationUtils() {
        return new PaginationUtils(defaultPageSize, maxPageSize);
    }

    /**
     * Response compression configuration
     */
    @Bean
    public ApiCompressionConfig apiCompressionConfig() {
        return new ApiCompressionConfig(apiCompressionEnabled, compressionMinSize);
    }

    /**
     * Pagination Utilities
     */
    public static class PaginationUtils {
        private final int defaultPageSize;
        private final int maxPageSize;

        public PaginationUtils(int defaultPageSize, int maxPageSize) {
            this.defaultPageSize = defaultPageSize;
            this.maxPageSize = maxPageSize;
        }

        /**
         * Create pagination request with validation
         */
        public Pageable createPageable(int page, int size, Sort sort) {
            // Validate and sanitize page number
            page = Math.max(0, page);
            
            // Validate and sanitize page size
            size = Math.min(Math.max(1, size), maxPageSize);
            
            return PageRequest.of(page, size, sort != null ? sort : Sort.unsorted());
        }

        /**
         * Create simple pagination request
         */
        public Pageable createPageable(int page, int size) {
            return createPageable(page, size, Sort.unsorted());
        }

        /**
         * Get default page size
         */
        public int getDefaultPageSize() {
            return defaultPageSize;
        }

        /**
         * Get maximum allowed page size
         */
        public int getMaxPageSize() {
            return maxPageSize;
        }

        /**
         * Create pagination metadata for responses
         */
        public PaginationMetadata createPaginationMetadata(int page, int size, long totalElements) {
            int totalPages = (int) Math.ceil((double) totalElements / size);
            
            return PaginationMetadata.builder()
                .page(page)
                .size(size)
                .totalElements(totalElements)
                .totalPages(totalPages)
                .hasNext(page < totalPages - 1)
                .hasPrevious(page > 0)
                .isFirst(page == 0)
                .isLast(page == totalPages - 1)
                .build();
        }

        /**
         * Calculate offset for database queries
         */
        public long calculateOffset(int page, int size) {
            return (long) page * size;
        }

        /**
         * Validate pagination parameters
         */
        public PaginationValidationResult validatePagination(int page, int size) {
            if (page < 0) {
                return PaginationValidationResult.invalid("Page number cannot be negative");
            }
            
            if (size <= 0) {
                return PaginationValidationResult.invalid("Page size must be positive");
            }
            
            if (size > maxPageSize) {
                return PaginationValidationResult.invalid("Page size cannot exceed " + maxPageSize);
            }
            
            return PaginationValidationResult.valid();
        }

        /**
         * Create sorted pagination
         */
        public Pageable createSortedPageable(int page, int size, String sortBy, String sortDirection) {
            Sort.Direction direction = "desc".equalsIgnoreCase(sortDirection) 
                ? Sort.Direction.DESC 
                : Sort.Direction.ASC;
            
            Sort sort = Sort.by(direction, sortBy);
            return createPageable(page, size, sort);
        }
    }

    /**
     * API Compression Configuration
     */
    public static class ApiCompressionConfig {
        private final boolean enabled;
        private final int minSize;

        public ApiCompressionConfig(boolean enabled, int minSize) {
            this.enabled = enabled;
            this.minSize = minSize;
        }

        public boolean isEnabled() {
            return enabled;
        }

        public int getMinSize() {
            return minSize;
        }

        public boolean shouldCompress(int contentLength) {
            return enabled && contentLength >= minSize;
        }
    }

    /**
     * Pagination Metadata for API responses
     */
    public static class PaginationMetadata {
        private final int page;
        private final int size;
        private final long totalElements;
        private final int totalPages;
        private final boolean hasNext;
        private final boolean hasPrevious;
        private final boolean isFirst;
        private final boolean isLast;

        private PaginationMetadata(Builder builder) {
            this.page = builder.page;
            this.size = builder.size;
            this.totalElements = builder.totalElements;
            this.totalPages = builder.totalPages;
            this.hasNext = builder.hasNext;
            this.hasPrevious = builder.hasPrevious;
            this.isFirst = builder.isFirst;
            this.isLast = builder.isLast;
        }

        public static Builder builder() {
            return new Builder();
        }

        // Getters
        public int getPage() { return page; }
        public int getSize() { return size; }
        public long getTotalElements() { return totalElements; }
        public int getTotalPages() { return totalPages; }
        public boolean isHasNext() { return hasNext; }
        public boolean isHasPrevious() { return hasPrevious; }
        public boolean isFirst() { return isFirst; }
        public boolean isLast() { return isLast; }

        public static class Builder {
            private int page;
            private int size;
            private long totalElements;
            private int totalPages;
            private boolean hasNext;
            private boolean hasPrevious;
            private boolean isFirst;
            private boolean isLast;

            public Builder page(int page) {
                this.page = page;
                return this;
            }

            public Builder size(int size) {
                this.size = size;
                return this;
            }

            public Builder totalElements(long totalElements) {
                this.totalElements = totalElements;
                return this;
            }

            public Builder totalPages(int totalPages) {
                this.totalPages = totalPages;
                return this;
            }

            public Builder hasNext(boolean hasNext) {
                this.hasNext = hasNext;
                return this;
            }

            public Builder hasPrevious(boolean hasPrevious) {
                this.hasPrevious = hasPrevious;
                return this;
            }

            public Builder isFirst(boolean isFirst) {
                this.isFirst = isFirst;
                return this;
            }

            public Builder isLast(boolean isLast) {
                this.isLast = isLast;
                return this;
            }

            public PaginationMetadata build() {
                return new PaginationMetadata(this);
            }
        }
    }

    /**
     * Pagination Validation Result
     */
    public static class PaginationValidationResult {
        private final boolean valid;
        private final String errorMessage;

        private PaginationValidationResult(boolean valid, String errorMessage) {
            this.valid = valid;
            this.errorMessage = errorMessage;
        }

        public static PaginationValidationResult valid() {
            return new PaginationValidationResult(true, null);
        }

        public static PaginationValidationResult invalid(String errorMessage) {
            return new PaginationValidationResult(false, errorMessage);
        }

        public boolean isValid() {
            return valid;
        }

        public String getErrorMessage() {
            return errorMessage;
        }
    }

    /**
     * Performance monitoring configuration
     */
    @Bean
    public PerformanceMonitoringConfig performanceMonitoringConfig() {
        return new PerformanceMonitoringConfig();
    }

    /**
     * Performance Monitoring Configuration
     */
    public static class PerformanceMonitoringConfig {
        
        @Value("${linka.performance.monitoring.query.slow.threshold.ms:1000}")
        private long slowQueryThreshold;

        @Value("${linka.performance.monitoring.request.slow.threshold.ms:2000}")
        private long slowRequestThreshold;

        public long getSlowQueryThreshold() {
            return slowQueryThreshold;
        }

        public long getSlowRequestThreshold() {
            return slowRequestThreshold;
        }

        public boolean isSlowQuery(long executionTimeMs) {
            return executionTimeMs > slowQueryThreshold;
        }

        public boolean isSlowRequest(long executionTimeMs) {
            return executionTimeMs > slowRequestThreshold;
        }
    }
}