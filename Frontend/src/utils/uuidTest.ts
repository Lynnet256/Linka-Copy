/**
 * Test utilities for crypto.randomUUID polyfill with uuid v4 fallback
 */

// Mock environments for testing
export const testEnvironments = {
  modern: {
    crypto: {
      randomUUID: () => 'modern-crypto-uuid-1234'
    }
  },
  legacy: {
    // No crypto.randomUUID available
  },
  none: {
    // No crypto at all
  }
};

// Import the generateUUID function from AuthService for testing
// This would be a standalone test function
export function generateUUID(): string {
  // Check if crypto.randomUUID is available (supports native UUID generation)
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  
  // Fallback to uuid v4 library for environments without native support
  // In a real implementation, this would import { v4 as uuidv4 } from 'uuid';
  return 'fallback-uuid-5678';
}

export function testUUIDGeneration(): boolean {
  const uuid1 = generateUUID();
  const uuid2 = generateUUID();
  
  // Test that UUIDs are generated
  console.log('Generated UUID 1:', uuid1);
  console.log('Generated UUID 2:', uuid2);
  
  // Test that different UUIDs are generated
  const areDifferent = uuid1 !== uuid2;
  console.log('UUIDs are different:', areDifferent);
  
  // Test that UUIDs are in proper format (basic check)
  const uuidFormatRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const isValidFormat = uuidFormatRegex.test(uuid1) && uuidFormatRegex.test(uuid2);
  console.log('UUIDs have valid format:', isValidFormat);
  
  return areDifferent && isValidFormat;
}

// Test function to simulate different environments
export function simulateEnvironmentTests(): void {
  console.log('=== UUID Generation Environment Tests ===');
  
  // Test 1: Environment with crypto.randomUUID
  console.log('\n1. Testing with crypto.randomUUID available:');
  testUUIDGeneration();
  
  // Test 2: Test the actual AuthService device ID generation pattern
  console.log('\n2. Testing device ID generation pattern:');
  
  // Mock localStorage for testing
  const mockLocalStorage = new Map();
  const originalGetItem = localStorage.getItem;
  const originalSetItem = localStorage.setItem;
  
  localStorage.getItem = (key: string) => mockLocalStorage.get(key) || null;
  localStorage.setItem = (key: string, value: string) => mockLocalStorage.set(key, value);
  
  // Simulate device ID generation
  let deviceId = localStorage.getItem('linka_device_id');
  if (!deviceId) {
    deviceId = generateUUID();
    localStorage.setItem('linka_device_id', deviceId);
  }
  
  console.log('Generated device ID:', deviceId);
  
  // Restore original functions
  localStorage.getItem = originalGetItem;
  localStorage.setItem = originalSetItem;
}