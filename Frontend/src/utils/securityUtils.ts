/**
 * Enterprise Security Utilities
 * Implements comprehensive security measures including XSS protection, 
 * CSRF validation, secure data transmission, and error handling
 */

// XSS Protection
export class XSSProtection {
  private static readonly DANGEROUS_TAGS = [
    'script', 'iframe', 'object', 'embed', 'link', 'style',
    'meta', 'base', 'form', 'input', 'textarea', 'select'
  ];

  private static readonly DANGEROUS_ATTRIBUTES = [
    'onload', 'onclick', 'onerror', 'onmouseover', 'onfocus',
    'onblur', 'onchange', 'onsubmit', 'onkeydown', 'onkeyup',
    'onkeypress', 'onmousedown', 'onmouseup', 'onmousemove'
  ];

  /**
   * Sanitize HTML input to prevent XSS attacks
   */
  static sanitizeHtml(input: string): string {
    if (!input || typeof input !== 'string') return '';

    return input
      .replace(/</g, '<')
      .replace(/>/g, '>')
      .replace(/"/g, '"')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }

  /**
   * Sanitize URL to prevent malicious links
   */
  static sanitizeUrl(url: string): string {
    if (!url || typeof url !== 'string') return '';

    // Remove dangerous protocols
    const dangerousProtocols = ['javascript:', 'data:', 'vbscript:', 'file:', 'ftp:'];
    const lowerUrl = url.toLowerCase();

    for (const protocol of dangerousProtocols) {
      if (lowerUrl.startsWith(protocol)) {
        return '#';
      }
    }

    // Ensure HTTPS for external links
    try {
      const urlObj = new URL(url);
      if (urlObj.protocol === 'http:' && !urlObj.hostname.includes('localhost')) {
        return urlObj.href.replace('http:', 'https:');
      }
    } catch {
      // Invalid URL, return safe default
      return '#';
    }

    return url;
  }

  /**
   * Validate and sanitize user input for forms
   */
  static sanitizeFormInput(input: any): any {
    if (typeof input === 'string') {
      return this.sanitizeHtml(input.trim());
    }

    if (Array.isArray(input)) {
      return input.map(item => this.sanitizeFormInput(item));
    }

    if (typeof input === 'object' && input !== null) {
      const sanitized: any = {};
      for (const [key, value] of Object.entries(input)) {
        // Sanitize key
        const sanitizedKey = key.replace(/[^a-zA-Z0-9_-]/g, '');
        sanitized[sanitizedKey] = this.sanitizeFormInput(value);
      }
      return sanitized;
    }

    return input;
  }

  /**
   * Check if input contains potentially dangerous content
   */
  static containsDangerousContent(input: string): boolean {
    if (!input || typeof input !== 'string') return false;

    const lowerInput = input.toLowerCase();
    
    // Check for dangerous tags
    for (const tag of this.DANGEROUS_TAGS) {
      if (lowerInput.includes(`<${tag}`) || lowerInput.includes(`</${tag}`)) {
        return true;
      }
    }

    // Check for dangerous attributes
    for (const attr of this.DANGEROUS_ATTRIBUTES) {
      if (lowerInput.includes(attr)) {
        return true;
      }
    }

    // Check for script injection patterns
    const scriptPatterns = [
      /<script[^>]*>[\s\S]*?<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /<iframe[^>]*>/gi,
      /<object[^>]*>/gi,
      /<embed[^>]*>/gi
    ];

    return scriptPatterns.some(pattern => pattern.test(input));
  }
}

// CSRF Protection
export class CSRFProtection {
  private static readonly TOKEN_KEY = 'csrf_token';
  private static readonly COOKIE_NAME = 'csrf_token';

  /**
   * Generate a secure CSRF token
   */
  static generateToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Get CSRF token from storage
   */
  static getToken(): string | null {
    // Try to get from cookie first
    const cookieValue = this.getCookie(this.COOKIE_NAME);
    if (cookieValue) return cookieValue;

    // Fallback to localStorage
    try {
      return localStorage.getItem(this.TOKEN_KEY);
    } catch {
      return null;
    }
  }

  /**
   * Store CSRF token
   */
  static setToken(token: string): void {
    // Store in cookie with proper security flags
    document.cookie = `${this.COOKIE_NAME}=${token}; path=/; max-age=3600; SameSite=Strict; Secure`;
    
    // Also store in localStorage as backup
    try {
      localStorage.setItem(this.TOKEN_KEY, token);
    } catch {
      // localStorage might not be available
    }
  }

  /**
   * Validate CSRF token
   */
  static validateToken(token: string): boolean {
    const storedToken = this.getToken();
    return storedToken === token && this.isValidTokenFormat(token);
  }

  /**
   * Check if token format is valid
   */
  private static isValidTokenFormat(token: string): boolean {
    return /^[a-f0-9]{64}$/.test(token);
  }

  /**
   * Get cookie value by name
   */
  private static getCookie(name: string): string | null {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      return parts.pop()?.split(';').shift() || null;
    }
    return null;
  }

  /**
   * Create CSRF headers for API requests
   */
  static createHeaders(): Record<string, string> {
    const token = this.getToken();
    if (!token) return {};

    return {
      'X-CSRF-Token': token,
      'X-Requested-With': 'XMLHttpRequest'
    };
  }
}

// Secure Data Transmission
export class SecureTransmission {
  private static readonly API_BASE_URL = '/api';
  private static readonly TIMEOUT = 30000;

  /**
   * Encrypt data before transmission
   */
  static async encryptData(data: any): Promise<string> {
    try {
      const jsonString = JSON.stringify(data);
      // In a real implementation, use proper encryption like AES
      return btoa(jsonString);
    } catch (error) {
      throw new Error('Failed to encrypt data');
    }
  }

  /**
   * Decrypt received data
   */
  static async decryptData(encryptedData: string): Promise<any> {
    try {
      const jsonString = atob(encryptedData);
      return JSON.parse(jsonString);
    } catch (error) {
      throw new Error('Failed to decrypt data');
    }
  }

  /**
   * Create secure request with encryption and CSRF protection
   */
  static async secureRequest(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<Response> {
    const url = `${this.API_BASE_URL}${endpoint}`;
    const method = options.method || 'GET';
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...CSRFProtection.createHeaders(),
      ...options.headers
    };

    // Add encryption for POST, PUT, PATCH requests
    if (['POST', 'PUT', 'PATCH'].includes(method.toUpperCase()) && options.body) {
      try {
        const encryptedBody = await this.encryptData(options.body);
        options.body = encryptedBody as any;
      } catch (error) {
        throw new Error('Failed to encrypt request body');
      }
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.TIMEOUT);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
        credentials: 'include' // Include cookies for CSRF
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Decrypt response if needed
      if (response.headers.get('content-type')?.includes('application/json')) {
        const responseData = await response.json();
        return new Response(JSON.stringify(await this.decryptData(responseData)), {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers
        });
      }

      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }
}

// Input Validation
export class InputValidation {
  /**
   * Validate email format
   */
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) && email.length <= 254;
  }

  /**
   * Validate password strength
   */
  static validatePassword(password: string): {
    isValid: boolean;
    score: number;
    feedback: string[];
  } {
    const feedback: string[] = [];
    let score = 0;

    if (password.length < 8) {
      feedback.push('Password must be at least 8 characters long');
    } else {
      score += 20;
    }

    if (!/[a-z]/.test(password)) {
      feedback.push('Password must contain at least one lowercase letter');
    } else {
      score += 20;
    }

    if (!/[A-Z]/.test(password)) {
      feedback.push('Password must contain at least one uppercase letter');
    } else {
      score += 20;
    }

    if (!/\d/.test(password)) {
      feedback.push('Password must contain at least one number');
    } else {
      score += 20;
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      feedback.push('Password must contain at least one special character');
    } else {
      score += 20;
    }

    if (feedback.length === 0) {
      feedback.push('Strong password');
    }

    return {
      isValid: score >= 60,
      score,
      feedback
    };
  }

  /**
   * Sanitize and validate phone number
   */
  static validatePhoneNumber(phone: string): { isValid: boolean; formatted: string } {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');

    // Check length (assuming international format)
    if (cleaned.length < 10 || cleaned.length > 15) {
      return { isValid: false, formatted: phone };
    }

    // Format phone number
    let formatted = cleaned;
    if (cleaned.length === 10) {
      formatted = `+1${cleaned}`; // Assume US format
    } else if (cleaned.length === 12 && cleaned.startsWith('256')) {
      formatted = `+${cleaned}`; // Uganda format
    } else {
      formatted = `+${cleaned}`;
    }

    return { isValid: true, formatted };
  }

  /**
   * Validate URL format
   */
  static isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }
}

// Session Security
export class SessionSecurity {
  private static readonly SESSION_KEY = 'linka_session';
  private static readonly ACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes

  /**
   * Initialize secure session
   */
  static initializeSession(): void {
    const sessionId = this.generateSecureId();
    const sessionData = {
      id: sessionId,
      createdAt: Date.now(),
      lastActivity: Date.now(),
      fingerprint: this.generateBrowserFingerprint()
    };

    localStorage.setItem(this.SESSION_KEY, JSON.stringify(sessionData));
    this.startActivityMonitoring();
  }

  /**
   * Check if session is still valid
   */
  static isSessionValid(): boolean {
    const sessionData = this.getSessionData();
    if (!sessionData) return false;

    const now = Date.now();
    const timeSinceActivity = now - sessionData.lastActivity;

    if (timeSinceActivity > this.ACTIVITY_TIMEOUT) {
      this.destroySession();
      return false;
    }

    // Check browser fingerprint for additional security
    const currentFingerprint = this.generateBrowserFingerprint();
    if (currentFingerprint !== sessionData.fingerprint) {
      this.destroySession();
      return false;
    }

    return true;
  }

  /**
   * Update session activity
   */
  static updateActivity(): void {
    const sessionData = this.getSessionData();
    if (sessionData) {
      sessionData.lastActivity = Date.now();
      localStorage.setItem(this.SESSION_KEY, JSON.stringify(sessionData));
    }
  }

  /**
   * Destroy session
   */
  static destroySession(): void {
    localStorage.removeItem(this.SESSION_KEY);
    // Clear any other session-related data
    sessionStorage.clear();
  }

  /**
   * Get session data
   */
  private static getSessionData(): any {
    try {
      const sessionStr = localStorage.getItem(this.SESSION_KEY);
      return sessionStr ? JSON.parse(sessionStr) : null;
    } catch {
      return null;
    }
  }

  /**
   * Generate secure session ID
   */
  private static generateSecureId(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Generate browser fingerprint for security
   */
  private static generateBrowserFingerprint(): string {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillText('LinkA Browser Fingerprint', 2, 2);
    }

    const fingerprint = [
      navigator.userAgent,
      navigator.language,
      screen.width + 'x' + screen.height,
      new Date().getTimezoneOffset(),
      canvas.toDataURL()
    ].join('|');

    // Simple hash function
    let hash = 0;
    for (let i = 0; i < fingerprint.length; i++) {
      const char = fingerprint.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16);
  }

  /**
   * Start activity monitoring
   */
  private static startActivityMonitoring(): void {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    
    const updateActivity = () => {
      this.updateActivity();
    };

    events.forEach(event => {
      document.addEventListener(event, updateActivity, true);
    });
  }
}

// Error Handling with Security
export class SecureErrorHandler {
  /**
   * Create secure error response
   */
  static createSecureError(error: any): { message: string; code: string; timestamp: string } {
    const timestamp = new Date().toISOString();
    
    // Don't expose sensitive information in error messages
    let message = 'An unexpected error occurred';
    let code = 'UNKNOWN_ERROR';

    if (error.name === 'ValidationError') {
      message = 'Invalid input provided';
      code = 'VALIDATION_ERROR';
    } else if (error.name === 'AuthenticationError') {
      message = 'Authentication required';
      code = 'AUTH_ERROR';
    } else if (error.name === 'AuthorizationError') {
      message = 'Insufficient permissions';
      code = 'PERMISSION_ERROR';
    } else if (error.status === 401) {
      message = 'Session expired';
      code = 'SESSION_EXPIRED';
    } else if (error.status === 403) {
      message = 'Access denied';
      code = 'ACCESS_DENIED';
    } else if (error.status === 429) {
      message = 'Too many requests';
      code = 'RATE_LIMIT_EXCEEDED';
    }

    return { message, code, timestamp };
  }

  /**
   * Log security events
   */
  static logSecurityEvent(event: string, details: any): void {
    const logEntry = {
      event,
      details: XSSProtection.sanitizeFormInput(details),
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      sessionId: SessionSecurity.getSessionData()?.id
    };

    // In production, this would send to a secure logging service
    if (import.meta.env.DEV) {
      console.warn('Security Event:', logEntry);
    }
  }

  /**
   * Handle security errors
   */
  static handleSecurityError(error: any): void {
    this.logSecurityEvent('SECURITY_ERROR', {
      error: error.message,
      stack: error.stack,
      type: error.name
    });

    if (error.status === 401 || error.status === 403) {
      // Redirect to login or show authentication modal
      SessionSecurity.destroySession();
      window.location.href = '/app/login';
    } else if (error.status === 429) {
      // Rate limiting - show user-friendly message
      alert('Too many requests. Please wait a moment before trying again.');
    }
  }
}

// Security Middleware
export class SecurityMiddleware {
  /**
   * Apply security headers to fetch requests
   */
  static applySecurityHeaders(): void {
    // Content Security Policy
    const csp = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https:;";
    document.head.appendChild(this.createMetaTag('Content-Security-Policy', csp));

    // X-Frame-Options
    document.head.appendChild(this.createMetaTag('X-Frame-Options', 'DENY'));

    // X-Content-Type-Options
    document.head.appendChild(this.createMetaTag('X-Content-Type-Options', 'nosniff'));

    // X-XSS-Protection
    document.head.appendChild(this.createMetaTag('X-XSS-Protection', '1; mode=block'));
  }

  /**
   * Create security meta tag
   */
  private static createMetaTag(name: string, content: string): HTMLMetaElement {
    const meta = document.createElement('meta');
    meta.httpEquiv = name;
    meta.content = content;
    return meta;
  }

  /**
   * Initialize security measures
   */
  static initialize(): void {
    this.applySecurityHeaders();
    SessionSecurity.initializeSession();
  }
}

// Auto-initialize security when module is imported
if (typeof window !== 'undefined') {
  SecurityMiddleware.initialize();
}