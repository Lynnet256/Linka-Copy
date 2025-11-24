package com.linka.backend.service;

import java.util.HashMap;
import java.util.Map;
import java.util.Random;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class SmsService {
    
    @Value("${app.sms.provider:twilio}")
    private String smsProvider;
    
    @Value("${app.sms.api.key:}")
    private String apiKey;

    private final Map<String, String> verificationCodes = new HashMap<>();
    private final Random random = new Random();
    
    public void sendVerificationCode(String phoneNumber) {
        String code = generateVerificationCode();
        verificationCodes.put(phoneNumber, code);
        
        // In a real implementation, integrate with SMS provider like Twilio
        System.out.println("SMS to " + phoneNumber + ": Your verification code is: " + code);
    }
    
    public boolean validateVerificationCode(String phoneNumber, String code) {
        String storedCode = verificationCodes.get(phoneNumber);
        return storedCode != null && storedCode.equals(code);
    }

    public void sendVerificationSms(String phoneNumber, String message) {
        // In a real implementation, integrate with SMS provider like Twilio
        System.out.println("SMS to " + phoneNumber + ": " + message);
    }
    
    private String generateVerificationCode() {
        return String.valueOf(100000 + random.nextInt(900000)); // 6-digit code
    }
    
    public void sendTransactionSms(String phoneNumber, String transactionDetails) {
        System.out.println("Transaction SMS to " + phoneNumber + ": " + transactionDetails);
    }
    
    public void sendPromotionalSms(String phoneNumber, String promotionMessage) {
        System.out.println("Promotion SMS to " + phoneNumber + ": " + promotionMessage);
    }
}