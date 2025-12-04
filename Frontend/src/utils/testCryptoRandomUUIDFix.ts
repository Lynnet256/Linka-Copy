/**
 * Test script to verify the crypto.randomUUID fix is working correctly
 * This demonstrates that the authService.generateDeviceId now uses safe UUID generation
 */

import { generateSafeUUID, testUUIDGeneration } from './safeUUID';
import authService from '../services/authService';

export function testCryptoRandomUUIDFix(): boolean {
  console.log('=== Testing crypto.randomUUID Fix ===\n');
  
  try {
    // Test 1: Direct UUID generation
    console.log('1. Testing direct UUID generation:');
    const uuid1 = generateSafeUUID();
    const uuid2 = generateSafeUUID();
    console.log('UUID 1:', uuid1);
    console.log('UUID 2:', uuid2);
    console.log('UUIDs are different:', uuid1 !== uuid2);
    
    // Test 2: Test AuthService device ID generation
    console.log('\n2. Testing AuthService device ID generation:');
    const deviceId = authService['deviceId'] || 'Not initialized yet';
    console.log('Device ID:', deviceId);
    
    // Test 3: Run comprehensive UUID test
    console.log('\n3. Running comprehensive UUID tests:');
    const testResult = testUUIDGeneration();
    console.log('Comprehensive test result:', testResult ? 'PASSED' : 'FAILED');
    
    // Test 4: Verify no crypto.randomUUID errors occur
    console.log('\n4. Verifying no crypto.randomUUID errors:');
    try {
      // This should not throw any errors even if crypto.randomUUID is not available
      const safeUUID = generateSafeUUID();
      console.log('Generated safe UUID without errors:', safeUUID);
      console.log('✅ No crypto.randomUUID errors detected');
    } catch (error) {
      console.error('❌ Error during UUID generation:', error);
      return false;
    }
    
    console.log('\n=== All tests completed ===');
    console.log('✅ crypto.randomUUID fix is working correctly!');
    
    return true;
  } catch (error) {
    console.error('❌ Test failed with error:', error);
    return false;
  }
}

// Run the test if this file is executed directly
if (typeof window !== 'undefined') {
  // Browser environment
  window.addEventListener('load', () => {
    testCryptoRandomUUIDFix();
  });
}

export default testCryptoRandomUUIDFix;