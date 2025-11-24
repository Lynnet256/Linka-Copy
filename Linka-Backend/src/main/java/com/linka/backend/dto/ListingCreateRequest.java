package com.linka.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ListingCreateRequest {
    
    @NotBlank(message = "Title is required")
    private String title;
    
    @NotBlank(message = "Description is required")
    private String description;
    
    @NotNull(message = "Price is required")
    @Positive(message = "Price must be positive")
    private BigDecimal price;
    
    private BigDecimal originalPrice;
    
    @NotNull(message = "Category ID is required")
    private Long categoryId;
    
    private String listingType; // SALE, RENT, SERVICE
    private String conditionType; // NEW, USED_GOOD, USED_FAIR, REFURBISHED
    
    private List<String> images; // URLs of uploaded images
    
    @NotBlank(message = "Location is required")
    private String location;
    
    private String city;
    private String district;
    private Double latitude;
    private Double longitude;
    
    private Integer quantityAvailable;
    private Integer minOrderQuantity;
    private Double weightKg;
    private String dimensions;
    
    private String brand;
    private String model;
    private String color;
    private String size;
    private String material;
    private String sku;
    private String barcode;
    private List<String> tags;
    
    private String seoTitle;
    private String seoDescription;
    
    private boolean negotiable;
    private boolean allowOffers;
    private BigDecimal minimumOffer;
    private boolean autoApproveOffers;
    
    private LocalDateTime expiresAt;
    private Integer featuredImageIndex;
}