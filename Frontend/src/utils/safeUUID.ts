/**
 * Safe UUID Generation Utility
 * Provides a reliable fallback system for UUID generation across different environments
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a UUID using crypto.randomUUID with safe fallback to uuid v4 library
 * This function is designed to work in all environments including:
 * - Modern browsers with crypto.randomUUID support
 * - Older browsers without crypto.randomUUID
 * - React Native environments
 * - Node.js environments (with proper polyfills)
 * - Any environment where crypto or localStorage might not be available
 * 
 * @returns {string} A valid UUID v4 string
 */
export function generateSafeUUID(): string {
  try {
    // Check if crypto.randomUUID is available and working
    if (
      typeof crypto !== 'undefined' && 
      crypto !== null &&
      typeof crypto.randomUUID === 'function'
    ) {
      const result = crypto.randomUUID();
      
      // Verify the result is a valid UUID string
      if (typeof result === 'string' && result.length > 0 && isValidUUID(result)) {
        return result;
      }
    }
  } catch (error) {
    console.warn('crypto.randomUUID failed, using uuid v4 fallback:', error);
  }
  
  // Fallback to uuid v4 library
  try {
    const fallbackUUID = uuidv4();
    if (typeof fallbackUUID === 'string' && fallbackUUID.length > 0 && isValidUUID(fallbackUUID)) {
      return fallbackUUID;
    }
  } catch (error) {
    console.error('uuid v4 library failed:', error);
  }
  
  // Ultimate fallback - generate a pseudo-UUID
  console.warn('Using ultimate fallback for UUID generation');
  return generatePseudoUUID();
}

/**
 * Generate a pseudo-UUID when all else fails
 * @returns {string} A pseudo-UUID string
 */
function generatePseudoUUID(): string {
  const timestamp = Date.now().toString(16);
  const randomPart = Math.random().toString(16).substr(2, 8);
  const randomPart2 = Math.random().toString(16).substr(2, 4);
  const randomPart3 = Math.random().toString(16).substr(2, 4);
  const randomPart4 = Math.random().toString(16).substr(2, 4);
  const randomPart5 = Math.random().toString(16).substr(2, 12);
  
  return `${timestamp}-${randomPart}-${randomPart2}${randomPart3}-${randomPart4}-${randomPart5}`;
}

/**
 * Validate UUID format
 * @param {string} uuid - The UUID string to validate
 * @returns {boolean} True if valid UUID format
 */
function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * Generate a device ID with localStorage persistence
 * This is a safer version that works even when localStorage is not available
 * 
 * @param {string} storageKey - The key to use for localStorage (default: 'linka_device_id')
 * @returns {string} A persistent device ID
 */
export function generateSafeDeviceId(storageKey: string = 'linka_device_id'): string {
  try {
    // Check if localStorage is available
    if (typeof localStorage !== 'undefined' && localStorage !== null) {
      const existingId = localStorage.getItem(storageKey);
      if (existingId && isValidUUID(existingId)) {
        return existingId;
      }
      
      // Generate new device ID
      const newDeviceId = generateSafeUUID();
      
      try {
        localStorage.setItem(storageKey, newDeviceId);
        return newDeviceId;
      } catch (storageError) {
        console.warn('Failed to store device ID in localStorage:', storageError);
        return newDeviceId;
      }
    }
  } catch (error) {
    console.warn('Error accessing localStorage, using ephemeral device ID:', error);
  }
  
  // Fallback when localStorage is not available
  return generateSafeUUID();
}

/**
 * Test function to verify UUID generation works correctly
 * @returns {boolean} True if UUID generation is working
 */
export function testUUIDGeneration(): boolean {
  try {
    const uuid1 = generateSafeUUID();
    const uuid2 = generateSafeUUID();
    const deviceId = generateSafeDeviceId();
    
    console.log('UUID Test Results:');
    console.log('UUID 1:', uuid1);
    console.log('UUID 2:', uuid2);
    console.log('Device ID:', deviceId);
    
    // Verify UUIDs are different
    const areDifferent = uuid1 !== uuid2;
    
    // Verify UUIDs are valid format
    const uuid1Valid = isValidUUID(uuid1);
    const uuid2Valid = isValidUUID(uuid2);
    const deviceIdValid = isValidUUID(deviceId);
    
    const allValid = areDifferent && uuid1Valid && uuid2Valid && deviceIdValid;
    
    console.log('UUIDs are different:', areDifferent);
    console.log('All UUIDs valid:', allValid);
    
    return allValid;
  } catch (error) {
    console.error('UUID generation test failed:', error);
    return false;
  }
}

export default {
  generateSafeUUID,
  generateSafeDeviceId,
  testUUIDGeneration
};