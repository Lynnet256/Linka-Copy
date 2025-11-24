package com.linka.backend.config;

import ch.qos.logback.classic.Level;
import ch.qos.logback.classic.encoder.PatternLayoutEncoder;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.ConsoleAppender;
import ch.qos.logback.core.rolling.RollingFileAppender;
import ch.qos.logback.core.rolling.SizeAndTimeBasedRollingPolicy;
import ch.qos.logback.core.util.OptionHelper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

/**
 * Structured JSON Logging Configuration
 * Provides production-ready logging with JSON format for better parsing and monitoring
 */
@Configuration
@Profile("!test")
public class StructuredLoggingConfig {

    @Value("${linka.logging.json.enabled:true}")
    private boolean jsonLoggingEnabled;

    @Value("${linka.logging.file.enabled:true}")
    private boolean fileLoggingEnabled;

    @Value("${linka.logging.level.root:INFO}")
    private String rootLogLevel;

    @Value("${linka.logging.level.com.linka.backend:INFO}")
    private String applicationLogLevel;

    @Value("${linka.logging.file.path:logs/application.log}")
    private String logFilePath;

    @Value("${linka.logging.file.max.size:100MB}")
    private String maxFileSize;

    @Value("${linka.logging.file.max.history:30}")
    private int maxHistory;

    @Value("${linka.logging.file.total.size.cap:1GB}")
    private String totalSizeCap;

    /**
     * Configure structured JSON logging pattern
     */
    public String getJsonLogPattern() {
        if (jsonLoggingEnabled) {
            return "{" +
                "\"timestamp\": \"%d{yyyy-MM-dd'T'HH:mm:ss.SSSXXX}\", " +
                "\"level\": \"%level\", " +
                "\"logger\": \"%logger{36}\", " +
                "\"thread\": \"%thread\", " +
                "\"message\": \"%msg\", " +
                "\"context\": \"%contextName\", " +
                "\"requestId\": \"%X{requestId:-}\", " +
                "\"userId\": \"%X{userId:-}\", " +
                "\"sessionId\": \"%X{sessionId:-}\", " +
                "\"traceId\": \"%X{traceId:-}\", " +
                "\"spanId\": \"%X{spanId:-}\", " +
                "\"exception\": \"%ex\"" +
                "}%n";
        }
        return "%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{36} - %msg%n";
    }

    /**
     * Configure console appender with JSON pattern
     */
    public ConsoleAppender<ILoggingEvent> createConsoleAppender() {
        ConsoleAppender<ILoggingEvent> appender = new ConsoleAppender<>();
        appender.setName("CONSOLE");
        appender.setContext(getLoggerContext());
        
        PatternLayoutEncoder encoder = new PatternLayoutEncoder();
        encoder.setContext(getLoggerContext());
        encoder.setPattern(getJsonLogPattern());
        encoder.start();
        
        appender.setEncoder(encoder);
        appender.start();
        
        return appender;
    }

    /**
     * Configure rolling file appender
     */
    public RollingFileAppender<ILoggingEvent> createFileAppender() {
        if (!fileLoggingEnabled) {
            return null;
        }
        
        RollingFileAppender<ILoggingEvent> appender = new RollingFileAppender<>();
        appender.setName("FILE");
        appender.setContext(getLoggerContext());
        appender.setFile(logFilePath);
        appender.setAppend(true);
        
        // Configure rolling policy
        SizeAndTimeBasedRollingPolicy<ILoggingEvent> rollingPolicy = 
            new SizeAndTimeBasedRollingPolicy<>();
        rollingPolicy.setContext(getLoggerContext());
        rollingPolicy.setParent(appender);
        rollingPolicy.setFileNamePattern(logFilePath + ".%d{yyyy-MM-dd}.%i");
        // Use default size limits for now to avoid compatibility issues
        // Use default size limits for now to avoid compatibility issues
        // rollingPolicy.setMaxFileSize(SizeAndTimeBasedRollingPolicy.DEFAULT_MAX_FILE_SIZE);
        rollingPolicy.setMaxHistory(maxHistory);
        // rollingPolicy.setTotalSizeCap(SizeAndTimeBasedRollingPolicy.DEFAULT_TOTAL_SIZE_CAP);
        rollingPolicy.start();
        
        appender.setRollingPolicy(rollingPolicy);
        
        // Configure encoder
        PatternLayoutEncoder encoder = new PatternLayoutEncoder();
        encoder.setContext(getLoggerContext());
        encoder.setPattern(getJsonLogPattern());
        encoder.start();
        
        appender.setEncoder(encoder);
        appender.start();
        
        return appender;
    }

    /**
     * Get log levels configuration
     */
    public String getRootLogLevel() {
        return rootLogLevel;
    }

    public String getApplicationLogLevel() {
        return applicationLogLevel;
    }

    /**
     * Create logger context (simplified for Spring Boot)
     */
    private ch.qos.logback.classic.LoggerContext getLoggerContext() {
        return (ch.qos.logback.classic.LoggerContext) org.slf4j.LoggerFactory.getILoggerFactory();
    }


}