/**
 * Comprehensive Accessibility Utilities
 * Implements ARIA standards, keyboard navigation, screen reader compatibility,
 * and WCAG 2.1 AA compliance features
 */

// ARIA Live Region Management
export class ARIALiveRegion {
  private static liveRegions: Map<string, HTMLElement> = new Map();

  /**
   * Create a live region for announcements
   */
  static createLiveRegion(id: string, level: 'polite' | 'assertive' = 'polite'): HTMLElement {
    let region = document.getElementById(id);
    
    if (!region) {
      region = document.createElement('div');
      region.id = id;
      region.setAttribute('aria-live', level);
      region.setAttribute('aria-atomic', 'true');
      region.className = 'sr-only'; // Screen reader only
      document.body.appendChild(region);
      this.liveRegions.set(id, region);
    }

    return region;
  }

  /**
   * Announce a message to screen readers
   */
  static announce(message: string, regionId: string = 'aria-live-region'): void {
    const region = this.createLiveRegion(regionId, 'polite');
    region.textContent = message;
    
    // Clear after a short delay to allow for repeated announcements
    setTimeout(() => {
      region.textContent = '';
    }, 1000);
  }

  /**
   * Announce urgent messages (interrupt current speech)
   */
  static announceUrgent(message: string, regionId: string = 'aria-urgent-region'): void {
    const region = this.createLiveRegion(regionId, 'assertive');
    region.textContent = message;
    
    setTimeout(() => {
      region.textContent = '';
    }, 1000);
  }

  /**
   * Clean up live regions
   */
  static cleanup(): void {
    this.liveRegions.forEach(region => {
      if (region.parentNode) {
        region.parentNode.removeChild(region);
      }
    });
    this.liveRegions.clear();
  }
}

// Keyboard Navigation Management
export class KeyboardNavigation {
  private static focusableElements: string = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
    '[contenteditable="true"]'
  ].join(', ');

  private static keyHandlers: Map<string, (event: KeyboardEvent) => void> = new Map();

  /**
   * Get all focusable elements within a container
   */
  static getFocusableElements(container: HTMLElement = document.body): HTMLElement[] {
    const elements = Array.from(container.querySelectorAll(this.focusableElements));
    return elements.filter(element => {
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && 
             getComputedStyle(element).visibility !== 'hidden';
    }) as HTMLElement[];
  }

  /**
   * Focus the first focusable element
   */
  static focusFirst(container: HTMLElement = document.body): HTMLElement | null {
    const focusableElements = this.getFocusableElements(container);
    return focusableElements.length > 0 ? focusableElements[0] : null;
  }

  /**
   * Focus the last focusable element
   */
  static focusLast(container: HTMLElement = document.body): HTMLElement | null {
    const focusableElements = this.getFocusableElements(container);
    return focusableElements.length > 0 ? focusableElements[focusableElements.length - 1] : null;
  }

  /**
   * Create a roving tabindex pattern
   */
  static createRovingTabindex(container: HTMLElement): void {
    const focusableElements = this.getFocusableElements(container);
    
    // Set tabindex -1 for all except first
    focusableElements.forEach((element, index) => {
      element.tabIndex = index === 0 ? 0 : -1;
    });

    // Handle arrow key navigation
    container.addEventListener('keydown', (event: KeyboardEvent) => {
      const currentIndex = focusableElements.findIndex(el => el === document.activeElement);
      
      switch (event.key) {
        case 'ArrowDown':
        case 'ArrowRight':
          event.preventDefault();
          const nextIndex = currentIndex < focusableElements.length - 1 ? currentIndex + 1 : 0;
          focusableElements[nextIndex].focus();
          break;
          
        case 'ArrowUp':
        case 'ArrowLeft':
          event.preventDefault();
          const prevIndex = currentIndex > 0 ? currentIndex - 1 : focusableElements.length - 1;
          focusableElements[prevIndex].focus();
          break;
          
        case 'Home':
          event.preventDefault();
          focusableElements[0].focus();
          break;
          
        case 'End':
          event.preventDefault();
          focusableElements[focusableElements.length - 1].focus();
          break;
      }
    });
  }

  /**
   * Trap focus within a container (for modals, menus, etc.)
   */
  static trapFocus(container: HTMLElement): () => void {
    const focusableElements = this.getFocusableElements(container);
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        if (event.shiftKey) {
          // Shift + Tab
          if (document.activeElement === firstFocusable) {
            event.preventDefault();
            lastFocusable.focus();
          }
        } else {
          // Tab
          if (document.activeElement === lastFocusable) {
            event.preventDefault();
            firstFocusable.focus();
          }
        }
      }

      if (event.key === 'Escape') {
        // Trigger custom escape handler if needed
        const escapeEvent = new CustomEvent('escapePressed');
        container.dispatchEvent(escapeEvent);
      }
    };

    container.addEventListener('keydown', handleKeyDown);
    firstFocusable?.focus();

    // Return cleanup function
    return () => {
      container.removeEventListener('keydown', handleKeyDown);
    };
  }

  /**
   * Register global keyboard shortcuts
   */
  static registerShortcut(keys: string, handler: (event: KeyboardEvent) => void, description?: string): void {
    this.keyHandlers.set(keys, handler);
    
    if (description) {
      this.registerShortcut.description = this.registerShortcut.description || new Map();
      this.registerShortcut.description.set(keys, description);
    }
  }

  /**
   * Initialize global keyboard shortcuts
   */
  static initializeGlobalShortcuts(): void {
    document.addEventListener('keydown', (event: KeyboardEvent) => {
      const key = this.getKeyString(event);
      const handler = this.keyHandlers.get(key);
      
      if (handler) {
        event.preventDefault();
        handler(event);
      }
    });
  }

  /**
   * Convert keyboard event to string representation
   */
  private static getKeyString(event: KeyboardEvent): string {
    const parts = [];
    if (event.ctrlKey) parts.push('ctrl');
    if (event.altKey) parts.push('alt');
    if (event.shiftKey) parts.push('shift');
    if (event.metaKey) parts.push('meta');
    parts.push(event.key.toLowerCase());
    return parts.join('+');
  }

  /**
   * Get shortcut description for help
   */
  static getShortcutDescription(keys: string): string | undefined {
    return (this.registerShortcut.description as Map<string, string>)?.get(keys);
  }
}

// Screen Reader Utilities
export class ScreenReaderUtils {
  /**
   * Create visually hidden element for screen readers
   */
  static createVisuallyHidden(text: string, className: string = ''): HTMLElement {
    const element = document.createElement('span');
    element.textContent = text;
    element.className = `sr-only ${className}`;
    return element;
  }

  /**
   * Add skip link to page
   */
  static addSkipLink(targetId: string, text: string = 'Skip to main content'): void {
    const skipLink = document.createElement('a');
    skipLink.href = `#${targetId}`;
    skipLink.textContent = text;
    skipLink.className = 'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:p-4 focus:bg-blue-600 focus:text-white focus:rounded';
    
    // Insert at beginning of body
    document.body.insertBefore(skipLink, document.body.firstChild);
  }

  /**
   * Announce page changes to screen readers
   */
  static announcePageChange(title: string): void {
    const announcement = `Page loaded: ${title}`;
    ARIALiveRegion.announce(announcement);
  }

  /**
   * Mark element as loading for screen readers
   */
  static markLoading(element: HTMLElement, text: string = 'Loading'): void {
    element.setAttribute('aria-busy', 'true');
    element.setAttribute('aria-live', 'polite');
    
    const loadingText = this.createVisuallyHidden(text);
    element.appendChild(loadingText);
    
    return () => {
      element.removeAttribute('aria-busy');
      element.removeAttribute('aria-live');
      loadingText.remove();
    };
  }

  /**
   * Create status message for screen readers
   */
  static createStatusMessage(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info'): HTMLElement {
    const messageEl = document.createElement('div');
    messageEl.setAttribute('role', 'status');
    messageEl.setAttribute('aria-live', 'polite');
    messageEl.className = 'sr-only';
    messageEl.textContent = message;
    
    // Add visual class for type (if not sr-only)
    messageEl.classList.add(`sr-only`);
    
    return messageEl;
  }
}

// Focus Management
export class FocusManagement {
  private static focusHistory: HTMLElement[] = [];
  private static maxHistorySize = 10;

  /**
   * Save current focus to history
   */
  static saveFocus(): void {
    const activeElement = document.activeElement as HTMLElement;
    if (activeElement && activeElement !== document.body) {
      this.focusHistory.unshift(activeElement);
      this.focusHistory = this.focusHistory.slice(0, this.maxHistorySize);
    }
  }

  /**
   * Restore focus from history
   */
  static restoreFocus(): void {
    while (this.focusHistory.length > 0) {
      const element = this.focusHistory.shift()!;
      if (document.contains(element)) {
        element.focus();
        return;
      }
    }
  }

  /**
   * Set focus to element and save current focus
   */
  static setFocus(element: HTMLElement): void {
    this.saveFocus();
    element.focus();
  }

  /**
   * Clear focus history
   */
  static clearHistory(): void {
    this.focusHistory = [];
  }

  /**
   * Make element focusable
   */
  static makeFocusable(element: HTMLElement, focusable: boolean = true): void {
    element.tabIndex = focusable ? 0 : -1;
  }

  /**
   * Focus element when it becomes visible
   */
  static focusWhenVisible(element: HTMLElement): void {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          element.focus();
          observer.unobserve(element);
        }
      });
    });
    
    observer.observe(element);
  }
}

// Color Contrast and Visual Accessibility
export class VisualAccessibility {
  /**
   * Check color contrast ratio
   */
  static getContrastRatio(color1: string, color2: string): number {
    const getLuminance = (color: string): number => {
      const rgb = this.hexToRgb(color);
      if (!rgb) return 0;
      
      const rsRGB = rgb.r / 255;
      const gsRGB = rgb.g / 255;
      const bsRGB = rgb.b / 255;
      
      const r = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
      const g = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
      const b = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);
      
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    
    const lum1 = getLuminance(color1);
    const lum2 = getLuminance(color2);
    const brightest = Math.max(lum1, lum2);
    const darkest = Math.min(lum1, lum2);
    
    return (brightest + 0.05) / (darkest + 0.05);
  }

  /**
   * Check if color combination meets WCAG AA standards
   */
  static meetsWCAGAA(color1: string, color2: string): boolean {
    return this.getContrastRatio(color1, color2) >= 4.5;
  }

  /**
   * Check if color combination meets WCAG AAA standards
   */
  static meetsWCAGAAA(color1: string, color2: string): boolean {
    return this.getContrastRatio(color1, color2) >= 7;
  }

  /**
   * Convert hex color to RGB
   */
  private static hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }

  /**
   * Detect user's motion preferences
   */
  static getMotionPreference(): 'none' | 'reduce' {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduce' : 'none';
  }

  /**
   * Detect user's color scheme preference
   */
  static getColorSchemePreference(): 'light' | 'dark' {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  /**
   * Apply reduced motion styles
   */
  static applyReducedMotion(element: HTMLElement): void {
    if (this.getMotionPreference() === 'reduce') {
      element.style.transition = 'none';
      element.style.animation = 'none';
    }
  }
}

// Comprehensive Accessibility Testing
export class AccessibilityTester {
  /**
   * Check if element has proper ARIA labels
   */
  static checkAriaLabels(element: HTMLElement): { hasLabel: boolean; label?: string } {
    const labels = [
      'aria-label',
      'aria-labelledby',
      'aria-describedby',
      'alt',
      'title'
    ];
    
    for (const attr of labels) {
      const value = element.getAttribute(attr);
      if (value) {
        return { hasLabel: true, label: value };
      }
    }
    
    return { hasLabel: false };
  }

  /**
   * Check if form element has associated label
   */
  static checkFormLabel(element: HTMLElement): boolean {
    if (element.hasAttribute('aria-label') || element.hasAttribute('aria-labelledby')) {
      return true;
    }
    
    const id = element.id;
    if (id) {
      const label = document.querySelector(`label[for="${id}"]`);
      if (label) return true;
    }
    
    // Check if element is wrapped in label
    const parentLabel = element.closest('label');
    return !!parentLabel;
  }

  /**
   * Check if heading structure is logical
   */
  static checkHeadingStructure(): { issues: string[]; structure: HTMLElement[] } {
    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    const issues: string[] = [];
    const structure: HTMLElement[] = [];
    
    let previousLevel = 0;
    headings.forEach((heading, index) => {
      const level = parseInt(heading.tagName.charAt(1));
      structure.push(heading);
      
      if (index === 0 && level !== 1) {
        issues.push('Page should start with an h1 element');
      }
      
      if (level > previousLevel + 1) {
        issues.push(`Heading level skip detected: h${previousLevel} to h${level}`);
      }
      
      previousLevel = level;
    });
    
    return { issues, structure };
  }

  /**
   * Run comprehensive accessibility audit
   */
  static runAudit(): {
    score: number;
    issues: Array<{
      type: string;
      severity: 'high' | 'medium' | 'low';
      message: string;
      element?: HTMLElement;
    }>;
    recommendations: string[];
  } {
    const issues: any[] = [];
    let score = 100;
    
    // Check for images without alt text
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      if (!img.alt && !img.getAttribute('aria-hidden')) {
        issues.push({
          type: 'Image Accessibility',
          severity: 'high',
          message: 'Image missing alt text',
          element: img
        });
        score -= 10;
      }
    });
    
    // Check for form elements without labels
    const formElements = document.querySelectorAll('input, select, textarea');
    formElements.forEach(element => {
      if (!this.checkFormLabel(element)) {
        issues.push({
          type: 'Form Accessibility',
          severity: 'high',
          message: 'Form element missing label',
          element: element as HTMLElement
        });
        score -= 10;
      }
    });
    
    // Check for missing page landmarks
    const landmarks = document.querySelectorAll('main, nav, aside, section, header, footer');
    if (landmarks.length === 0) {
      issues.push({
        type: 'Landmarks',
        severity: 'medium',
        message: 'Page missing landmarks for navigation'
      });
      score -= 5;
    }
    
    // Check heading structure
    const headingIssues = this.checkHeadingStructure();
    headingIssues.issues.forEach(issue => {
      issues.push({
        type: 'Heading Structure',
        severity: 'medium',
        message: issue
      });
      score -= 5;
    });
    
    const recommendations = [
      'Ensure all interactive elements are keyboard accessible',
      'Provide alternative text for all images',
      'Use semantic HTML elements',
      'Maintain logical heading hierarchy',
      'Provide sufficient color contrast',
      'Include skip navigation links',
      'Use ARIA labels where semantic HTML is insufficient',
      'Test with screen readers',
      'Ensure focus indicators are visible',
      'Support keyboard navigation'
    ];
    
    return {
      score: Math.max(0, score),
      issues,
      recommendations
    };
  }
}

// Initialize keyboard navigation shortcuts
KeyboardNavigation.initializeGlobalShortcuts();

// Register common shortcuts
KeyboardNavigation.registerShortcut('alt+h', () => {
  const homeLink = document.querySelector('a[href*="home"]') as HTMLElement;
  if (homeLink) homeLink.focus();
}, 'Go to home page');

KeyboardNavigation.registerShortcut('alt+s', () => {
  const searchInput = document.querySelector('input[type="search"], input[placeholder*="search" i]') as HTMLElement;
  if (searchInput) searchInput.focus();
}, 'Go to search');

KeyboardNavigation.registerShortcut('alt+p', () => {
  const profileLink = document.querySelector('a[href*="profile"]') as HTMLElement;
  if (profileLink) profileLink.focus();
}, 'Go to profile');

KeyboardNavigation.registerShortcut('escape', () => {
  // Close any open modals or menus
  const activeModal = document.querySelector('[role="dialog"][aria-modal="true"]');
  if (activeModal) {
    const closeButton = activeModal.querySelector('button[aria-label*="close" i]') as HTMLElement;
    if (closeButton) closeButton.click();
  }
}, 'Close dialogs and menus');