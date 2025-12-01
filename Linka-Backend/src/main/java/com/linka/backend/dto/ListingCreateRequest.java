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
    
    // Explicit getters for compatibility
    public Long getCategoryId() { return categoryId; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public BigDecimal getPrice() { return price; }
    public BigDecimal getOriginalPrice() { return originalPrice; }
    public String getListingType() { return listingType; }
    public String getConditionType() { return conditionType; }
    public String getLocation() { return location; }
    public String getCity() { return city; }
    public String getDistrict() { return district; }
    public Double getLatitude() { return latitude; }
    public Double getLongitude() { return longitude; }
    public Double getWeightKg() { return weightKg; }
    public String getDimensions() { return dimensions; }
    public String getBrand() { return brand; }
    public String getModel() { return model; }
    public String getColor() { return color; }
    public String getSize() { return size; }
    public String getMaterial() { return material; }
    public String getSku() { return sku; }
    public String getBarcode() { return barcode; }
    public List<String> getTags() { return tags; }
    public String getSeoTitle() { return seoTitle; }
    public String getSeoDescription() { return seoDescription; }
    public boolean isNegotiable() { return negotiable; }
    public boolean isAllowOffers() { return allowOffers; }
    public BigDecimal getMinimumOffer() { return minimumOffer; }
    public boolean isAutoApproveOffers() { return autoApproveOffers; }
    public LocalDateTime getExpiresAt() { return expiresAt; }
    public Integer getFeaturedImageIndex() { return featuredImageIndex; }
    public Integer getQuantityAvailable() { return quantityAvailable; }
    public Integer getMinOrderQuantity() { return minOrderQuantity; }
    public List<String> getImages() { return images; }
}