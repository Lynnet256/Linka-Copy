package com.linka.backend.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Comprehensive Input Validation Service
 * Provides security-focused input validation and sanitization
 * Protects against XSS, SQL injection, and other injection attacks
 */
@Service
public class InputValidationService {

    private static final Logger logger = LoggerFactory.getLogger(InputValidationService.class);

    // Common XSS patterns
    private static final Pattern XSS_PATTERN = Pattern.compile(
        "<script[^>]*>.*?</script>|<[^>]+>|javascript:|on\\w+\\s*=", 
        Pattern.CASE_INSENSITIVE | Pattern.DOTALL
    );

    // SQL injection patterns
    private static final Pattern SQL_INJECTION_PATTERN = Pattern.compile(
        "(\\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\\b)|(--|/\\*|\\*/)|('|(\\-\\-))",
        Pattern.CASE_INSENSITIVE
    );

    // File upload security patterns
    private static final Pattern FILE_NAME_PATTERN = Pattern.compile(
        "^[a-zA-Z0-9._-]+$"
    );

    // Email validation pattern
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
        "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"
    );

    // Phone number pattern (Uganda format)
    private static final Pattern PHONE_PATTERN = Pattern.compile(
        "^(\\+256|0)[0-9]{9}$"
    );

    // Allowed file extensions
    private static final Set<String> ALLOWED_IMAGE_EXTENSIONS = new HashSet<>(
        Arrays.asList("jpg", "jpeg", "png", "webp", "gif")
    );

    // Allowed video extensions
    private static final Set<String> ALLOWED_VIDEO_EXTENSIONS = new HashSet<>(
        Arrays.asList("mp4", "avi", "mov", "wmv", "flv", "webm", "mkv", "3gp")
    );

    // Dangerous file extensions
    private static final Set<String> DANGEROUS_EXTENSIONS = new HashSet<>(
        Arrays.asList("exe", "bat", "cmd", "com", "pif", "scr", "vbs", "js", "jar", "sh", "php", "asp", "jsp")
    );

    // Video content validation patterns
    private static final Pattern VIDEO_DURATION_PATTERN = Pattern.compile("^(\\d{1,2}):([0-5]\\d):([0-5]\\d)$|^(\\d{1,2}):([0-5]\\d)$");

    // Maximum lengths for different fields
    private static final int MAX_EMAIL_LENGTH = 255;
    private static final int MAX_PASSWORD_LENGTH = 128;
    private static final int MAX_NAME_LENGTH = 100;
    private static final int MAX_DESCRIPTION_LENGTH = 2000;
    private static final int MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    private static final int MAX_VIDEO_FILE_SIZE = 500 * 1024 * 1024; // 500MB
    private static final int MAX_FILENAME_LENGTH = 255;
    private static final int MAX_VIDEO_TITLE_LENGTH = 200;
    private static final int MAX_VIDEO_DESCRIPTION_LENGTH = 2000;
    private static final int MAX_DURATION_SECONDS = 300; // 5 minutes maximum

    /**
     * Validate and sanitize email address
     */
    public ValidationResult<String> validateEmail(String email) {
        if (email == null || email.trim().isEmpty()) {
            return ValidationResult.error("Email is required");
        }

        email = email.trim().toLowerCase();

        if (email.length() > MAX_EMAIL_LENGTH) {
            return ValidationResult.error("Email is too long");
        }

        if (!EMAIL_PATTERN.matcher(email).matches()) {
            return ValidationResult.error("Invalid email format");
        }

        // Check for XSS
        if (containsXSS(email)) {
            return ValidationResult.error("Email contains potentially malicious content");
        }

        return ValidationResult.success(sanitizeString(email));
    }

    /**
     * Validate and sanitize password
     */
    public ValidationResult<String> validatePassword(String password) {
        if (password == null || password.isEmpty()) {
            return ValidationResult.error("Password is required");
        }

        if (password.length() < 8) {
            return ValidationResult.error("Password must be at least 8 characters long");
        }

        if (password.length() > MAX_PASSWORD_LENGTH) {
            return ValidationResult.error("Password is too long");
        }

        // Check for common weak passwords
        if (isWeakPassword(password)) {
            return ValidationResult.error("Password is too weak. Please use a stronger password");
        }

        // Check for injection attacks
        if (containsSQLInjection(password) || containsXSS(password)) {
            return ValidationResult.error("Password contains potentially malicious content");
        }

        return ValidationResult.success(password);
    }

    /**
     * Validate and sanitize user names
     */
    public ValidationResult<String> validateName(String name, String fieldName) {
        if (name == null || name.trim().isEmpty()) {
            return ValidationResult.error(fieldName + " is required");
        }

        name = name.trim();

        if (name.length() > MAX_NAME_LENGTH) {
            return ValidationResult.error(fieldName + " is too long");
        }

        // Check for XSS
        if (containsXSS(name)) {
            return ValidationResult.error(fieldName + " contains potentially malicious content");
        }

        // Check for SQL injection
        if (containsSQLInjection(name)) {
            return ValidationResult.error(fieldName + " contains potentially malicious content");
        }

        return ValidationResult.success(sanitizeString(name));
    }

    /**
     * Validate phone number (Uganda format)
     */
    public ValidationResult<String> validatePhoneNumber(String phoneNumber) {
        if (phoneNumber == null || phoneNumber.trim().isEmpty()) {
            return ValidationResult.error("Phone number is required");
        }

        phoneNumber = phoneNumber.trim();

        // Remove spaces and dashes for validation
        String cleanPhone = phoneNumber.replaceAll("[\\s-]", "");

        if (!PHONE_PATTERN.matcher(cleanPhone).matches()) {
            return ValidationResult.error("Invalid phone number format. Use format: +256XXXXXXXXX or 0XXXXXXXXX");
        }

        // Check for XSS
        if (containsXSS(phoneNumber)) {
            return ValidationResult.error("Phone number contains potentially malicious content");
        }

        return ValidationResult.success(cleanPhone);
    }

    /**
     * Validate file upload
     */
    public ValidationResult<FileValidationResult> validateFileUpload(String originalFilename, long fileSize) {
        if (originalFilename == null || originalFilename.trim().isEmpty()) {
            return ValidationResult.error("Filename is required");
        }

        // Check file size
        if (fileSize > MAX_FILE_SIZE) {
            return ValidationResult.error("File size exceeds maximum limit of 10MB");
        }

        if (fileSize <= 0) {
            return ValidationResult.error("Invalid file size");
        }

        // Extract file extension
        String extension = getFileExtension(originalFilename).toLowerCase();
        
        if (extension.isEmpty()) {
            return ValidationResult.error("File must have an extension");
        }

        // Check if extension is dangerous
        if (DANGEROUS_EXTENSIONS.contains(extension)) {
            return ValidationResult.error("File type not allowed");
        }

        // Check if it's an allowed image type
        if (!ALLOWED_IMAGE_EXTENSIONS.contains(extension)) {
            return ValidationResult.error("Only image files are allowed: " + String.join(", ", ALLOWED_IMAGE_EXTENSIONS));
        }

        // Sanitize filename
        String sanitizedFilename = sanitizeFilename(originalFilename);
        
        if (sanitizedFilename.length() > MAX_FILENAME_LENGTH) {
            return ValidationResult.error("Filename is too long");
        }

        // Check for XSS in filename
        if (containsXSS(originalFilename)) {
            return ValidationResult.error("Filename contains potentially malicious content");
        }

        FileValidationResult result = new FileValidationResult(sanitizedFilename, extension, fileSize);
        return ValidationResult.success(result);
    }

    /**
     * Validate and sanitize description text
     */
    public ValidationResult<String> validateDescription(String description) {
        if (description == null) {
            return ValidationResult.success(""); // Allow empty descriptions
        }

        if (description.length() > MAX_DESCRIPTION_LENGTH) {
            return ValidationResult.error("Description is too long (maximum " + MAX_DESCRIPTION_LENGTH + " characters)");
        }

        // Check for XSS
        if (containsXSS(description)) {
            return ValidationResult.error("Description contains potentially malicious content");
        }

        // Check for SQL injection
        if (containsSQLInjection(description)) {
            return ValidationResult.error("Description contains potentially malicious content");
        }

        return ValidationResult.success(sanitizeString(description));
    }

    /**
     * Validate listing title
     */
    public ValidationResult<String> validateListingTitle(String title) {
        if (title == null || title.trim().isEmpty()) {
            return ValidationResult.error("Title is required");
        }

        title = title.trim();

        if (title.length() > 200) {
            return ValidationResult.error("Title is too long (maximum 200 characters)");
        }

        if (containsXSS(title) || containsSQLInjection(title)) {
            return ValidationResult.error("Title contains potentially malicious content");
        }

        return ValidationResult.success(sanitizeString(title));
    }

    /**
     * Validate price
     */
    public ValidationResult<Double> validatePrice(String priceStr) {
        if (priceStr == null || priceStr.trim().isEmpty()) {
            return ValidationResult.error("Price is required");
        }

        try {
            double price = Double.parseDouble(priceStr.trim());
            
            if (price < 0) {
                return ValidationResult.error("Price cannot be negative");
            }

            if (price > 999999999.99) {
                return ValidationResult.error("Price is too high");
            }

            return ValidationResult.success(price);
        } catch (NumberFormatException e) {
            return ValidationResult.error("Invalid price format");
        }
    }
    /**
     * Validate video file upload
     */
    public ValidationResult<FileValidationResult> validateVideoFileUpload(String originalFilename, long fileSize) {
        if (originalFilename == null || originalFilename.trim().isEmpty()) {
            return ValidationResult.error("Filename is required");
        }

        // Check file size for video (larger limit)
        if (fileSize > MAX_VIDEO_FILE_SIZE) {
            return ValidationResult.error("Video file size exceeds maximum limit of 500MB");
        }

        if (fileSize <= 0) {
            return ValidationResult.error("Invalid file size");
        }

        // Extract file extension
        String extension = getFileExtension(originalFilename).toLowerCase();
        
        if (extension.isEmpty()) {
            return ValidationResult.error("Video must have an extension");
        }

        // Check if extension is dangerous
        if (DANGEROUS_EXTENSIONS.contains(extension)) {
            return ValidationResult.error("File type not allowed");
        }

        // Check if it's an allowed video type
        if (!ALLOWED_VIDEO_EXTENSIONS.contains(extension)) {
            return ValidationResult.error("Only video files are allowed: " + String.join(", ", ALLOWED_VIDEO_EXTENSIONS));
        }

        // Sanitize filename
        String sanitizedFilename = sanitizeFilename(originalFilename);
        
        if (sanitizedFilename.length() > MAX_FILENAME_LENGTH) {
            return ValidationResult.error("Filename is too long");
        }

        // Check for XSS in filename
        if (containsXSS(originalFilename)) {
            return ValidationResult.error("Filename contains potentially malicious content");
        }

        FileValidationResult result = new FileValidationResult(sanitizedFilename, extension, fileSize);
        return ValidationResult.success(result);
    }

    /**
     * Validate video title
     */
    public ValidationResult<String> validateVideoTitle(String title) {
        if (title == null || title.trim().isEmpty()) {
            return ValidationResult.error("Video title is required");
        }

        title = title.trim();

        if (title.length() > MAX_VIDEO_TITLE_LENGTH) {
            return ValidationResult.error("Video title is too long (maximum " + MAX_VIDEO_TITLE_LENGTH + " characters)");
        }

        if (containsXSS(title) || containsSQLInjection(title)) {
            return ValidationResult.error("Video title contains potentially malicious content");
        }

        return ValidationResult.success(sanitizeString(title));
    }

    /**
     * Validate video description
     */
    public ValidationResult<String> validateVideoDescription(String description) {
        if (description == null) {
            return ValidationResult.success(""); // Allow empty descriptions
        }

        if (description.length() > MAX_VIDEO_DESCRIPTION_LENGTH) {
            return ValidationResult.error("Video description is too long (maximum " + MAX_VIDEO_DESCRIPTION_LENGTH + " characters)");
        }

        if (containsXSS(description) || containsSQLInjection(description)) {
            return ValidationResult.error("Video description contains potentially malicious content");
        }

        return ValidationResult.success(sanitizeString(description));
    }

    /**
     * Validate video tags
     */
    public ValidationResult<Set<String>> validateVideoTags(String tagsString) {
        if (tagsString == null || tagsString.trim().isEmpty()) {
            return ValidationResult.success(new HashSet<>()); // Allow empty tags
        }

        String[] tags = tagsString.split(",");
        Set<String> validTags = new HashSet<>();
        
        for (String tag : tags) {
            tag = tag.trim().toLowerCase();
            
            if (tag.length() == 0) continue;
            
            if (tag.length() > 50) {
                return ValidationResult.error("Tag '" + tag + "' is too long (maximum 50 characters)");
            }
            
            if (containsXSS(tag) || containsSQLInjection(tag)) {
                return ValidationResult.error("Tag '" + tag + "' contains potentially malicious content");
            }
            
            // Only allow alphanumeric characters and hyphens
            if (!tag.matches("^[a-z0-9-]+$")) {
                return ValidationResult.error("Tag '" + tag + "' contains invalid characters");
            }
            
            validTags.add(tag);
        }
        
        if (validTags.size() > 10) {
            return ValidationResult.error("Maximum 10 tags allowed");
        }
        
        return ValidationResult.success(validTags);
    }

    /**
     * Validate video duration (in seconds)
     */
    public ValidationResult<Integer> validateVideoDuration(int durationSeconds) {
        if (durationSeconds <= 0) {
            return ValidationResult.error("Video duration must be greater than 0");
        }
        
        if (durationSeconds > MAX_DURATION_SECONDS) {
            return ValidationResult.error("Video duration exceeds maximum limit of " + (MAX_DURATION_SECONDS / 60) + " minutes");
        }
        
        return ValidationResult.success(durationSeconds);
    }

    /**
     * Validate video visibility settings
     */
    public ValidationResult<String> validateVideoVisibility(String visibility) {
        if (visibility == null || visibility.trim().isEmpty()) {
            return ValidationResult.error("Video visibility is required");
        }
        
        visibility = visibility.toLowerCase().trim();
        
        if (!visibility.equals("public") && !visibility.equals("private") && !visibility.equals("unlisted")) {
            return ValidationResult.error("Invalid visibility setting. Must be: public, private, or unlisted");
        }
        
        return ValidationResult.success(visibility);
    }

    /**
     * Check if input contains XSS patterns
     */
    private boolean containsXSS(String input) {
        if (input == null) return false;
        return XSS_PATTERN.matcher(input).find();
    }

    /**
     * Check if input contains SQL injection patterns
     */
    private boolean containsSQLInjection(String input) {
        if (input == null) return false;
        return SQL_INJECTION_PATTERN.matcher(input).find();
    }

    /**
     * Check if password is weak
     */
    private boolean isWeakPassword(String password) {
        // Common weak passwords
        Set<String> commonPasswords = new HashSet<>(Arrays.asList(
            "password", "123456", "123456789", "qwerty", "abc123", 
            "password123", "admin", "letmein", "welcome", "monkey"
        ));
        
        if (commonPasswords.contains(password.toLowerCase())) {
            return true;
        }
        
        // Check if password is too simple (all same character or sequential)
        char firstChar = password.charAt(0);
        boolean allSame = true;
        boolean sequential = true;
        
        for (int i = 1; i < password.length(); i++) {
            if (password.charAt(i) != firstChar) {
                allSame = false;
            }
            if (i > 0 && password.charAt(i) != password.charAt(i - 1) + 1) {
                sequential = false;
            }
        }
        
        return allSame || sequential;
    }

    /**
     * Sanitize string by removing/replacing dangerous characters
     */
    private String sanitizeString(String input) {
        if (input == null) return null;
        
        // Simple sanitization - remove potentially dangerous characters
        return input.replace("<", "_").replace(">", "_");
    }

    /**
     * Sanitize filename
     */
    private String sanitizeFilename(String filename) {
        if (filename == null) return "unnamed_file";
        
        // Remove path components
        filename = filename.replaceAll("[/\\\\]+", "_");
        
        // Remove dangerous characters
        filename = filename.replaceAll("[^a-zA-Z0-9._-]", "_");
        
        // Replace multiple underscores with single underscore
        filename = filename.replaceAll("_{2,}", "_");
        
        // Remove leading/trailing underscores and dots
        filename = filename.replaceAll("^[._]+|[._]+$", "");
        
        return filename.isEmpty() ? "unnamed_file" : filename;
    }

    /**
     * Get file extension
     */
    private String getFileExtension(String filename) {
        if (filename == null || filename.lastIndexOf('.') == -1) {
            return "";
        }
        return filename.substring(filename.lastIndexOf('.') + 1);
    }

    /**
     * Validation result class
     */
    public static class ValidationResult<T> {
        private final boolean valid;
        private final T value;
        private final String errorMessage;

        private ValidationResult(boolean valid, T value, String errorMessage) {
            this.valid = valid;
            this.value = value;
            this.errorMessage = errorMessage;
        }

        public static <T> ValidationResult<T> success(T value) {
            return new ValidationResult<>(true, value, null);
        }

        public static <T> ValidationResult<T> error(String errorMessage) {
            return new ValidationResult<>(false, null, errorMessage);
        }

        public boolean isValid() { return valid; }
        public T getValue() { return value; }
        public String getErrorMessage() { return errorMessage; }
    }

    /**
     * File validation result class
     */
    public static class FileValidationResult {
        private final String sanitizedFilename;
        private final String extension;
        private final long fileSize;

        public FileValidationResult(String sanitizedFilename, String extension, long fileSize) {
            this.sanitizedFilename = sanitizedFilename;
            this.extension = extension;
            this.fileSize = fileSize;
        }

        public String getSanitizedFilename() { return sanitizedFilename; }
        public String getExtension() { return extension; }
        public long getFileSize() { return fileSize; }
    }
}