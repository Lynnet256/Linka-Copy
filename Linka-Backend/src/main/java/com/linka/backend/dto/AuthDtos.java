package com.linka.backend.dto;

import com.linka.backend.entity.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

public class AuthDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RegisterRequest {
        @NotBlank(message = "First name is required")
        private String firstName;
        
        @NotBlank(message = "Last name is required")
        private String lastName;
        
        @Email(message = "Invalid email format")
        @NotBlank(message = "Email is required")
        private String email;
        
        @Pattern(regexp = "^(\\+256|0)(7[0-9]{8}|3[0-9]{8})$", message = "Invalid Uganda phone number")
        @NotBlank(message = "Phone number is required")
        private String phoneNumber;
        
        @NotBlank(message = "Password is required")
        private String password;
        
        @NotBlank(message = "Location is required")
        private String location;
        
        private String city;
        private String district;
        private String country = "Uganda";
        
        // Explicit getters for compatibility
        public String getFirstName() { return firstName; }
        public String getLastName() { return lastName; }
        public String getEmail() { return email; }
        public String getPhoneNumber() { return phoneNumber; }
        public String getPassword() { return password; }
        public String getLocation() { return location; }
        public String getCity() { return city; }
        public String getDistrict() { return district; }
        public String getCountry() { return country; }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginRequest {
        @Email(message = "Invalid email format")
        @NotBlank(message = "Email is required")
        private String email;
        
        @NotBlank(message = "Password is required")
        private String password;
        
        // Explicit getters for compatibility
        public String getEmail() { return email; }
        public String getPassword() { return password; }
    }

    @Data
    @Builder
    @NoArgsConstructor
    public static class AuthResponse {
        private User user;
        private Tokens tokens;
        private String message;

        @Data
        @Builder
        @NoArgsConstructor
        public static class Tokens {
            private String accessToken;
            private String refreshToken;
            private int expiresIn;
            private String tokenType;
            
            // Constructor for backward compatibility
            public Tokens(String accessToken, String refreshToken, int expiresIn, String tokenType) {
                this.accessToken = accessToken;
                this.refreshToken = refreshToken;
                this.expiresIn = expiresIn;
                this.tokenType = tokenType;
            }
        }
        
        // Constructor for backward compatibility
        public AuthResponse(User user, Tokens tokens, String message) {
            this.user = user;
            this.tokens = tokens;
            this.message = message;
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PasswordResetRequest {
        @Email(message = "Invalid email format")
        @NotBlank(message = "Email is required")
        private String email;
        
        // Explicit getters for compatibility
        public String getEmail() { return email; }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PasswordChangeRequest {
        @NotBlank(message = "Current password is required")
        private String currentPassword;
        
        @NotBlank(message = "New password is required")
        private String newPassword;
        
        @NotBlank(message = "Confirm password is required")
        private String confirmPassword;
        
        // Explicit getters for compatibility
        public String getCurrentPassword() { return currentPassword; }
        public String getNewPassword() { return newPassword; }
        public String getConfirmPassword() { return confirmPassword; }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EmailVerificationRequest {
        @NotBlank(message = "User ID is required")
        private Long userId;
        
        @NotBlank(message = "Verification token is required")
        private String token;
        
        // Explicit getters for compatibility
        public Long getUserId() { return userId; }
        public String getToken() { return token; }
    }


}