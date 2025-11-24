package com.linka.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class ImageUploadService {

    @Value("${file.upload.dir:uploads/}")
    private String uploadDir;

    public List<String> uploadImages(List<MultipartFile> files, String listingId) throws IOException {
        List<String> imageUrls = new ArrayList<>();
        
        // Create listing directory if it doesn't exist
        Path listingDir = Paths.get(uploadDir, "listings", listingId);
        Files.createDirectories(listingDir);
        
        for (MultipartFile file : files) {
            if (!file.isEmpty()) {
                String fileName = generateUniqueFileName(file.getOriginalFilename());
                Path targetPath = listingDir.resolve(fileName);
                
                // Copy file to target location
                Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
                
                // Generate URL for the uploaded file
                String imageUrl = "/uploads/listings/" + listingId + "/" + fileName;
                imageUrls.add(imageUrl);
            }
        }
        
        return imageUrls;
    }

    public String uploadImage(MultipartFile file) throws IOException {
        String fileName = generateUniqueFileName(file.getOriginalFilename());
        Path targetPath = Paths.get(uploadDir, fileName);
        
        // Create upload directory if it doesn't exist
        Files.createDirectories(targetPath.getParent());
        
        // Copy file to target location
        Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
        
        // Generate URL for the uploaded file
        return "/uploads/" + fileName;
    }

    public void deleteImage(String imageUrl) throws IOException {
        if (imageUrl != null && imageUrl.startsWith("/uploads/")) {
            String filePath = imageUrl.substring("/uploads/".length());
            Path path = Paths.get(uploadDir, filePath);
            Files.deleteIfExists(path);
        }
    }

    private String generateUniqueFileName(String originalFileName) {
        String extension = getFileExtension(originalFileName);
        String fileName = UUID.randomUUID().toString();
        return fileName + extension;
    }

    private String getFileExtension(String fileName) {
        int lastDot = fileName.lastIndexOf('.');
        return lastDot != -1 ? fileName.substring(lastDot) : "";
    }
}