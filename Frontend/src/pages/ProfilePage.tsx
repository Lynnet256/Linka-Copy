import React from 'react';
import { ProtectedRoute } from '../contexts/AuthContext';
import EnhancedProfilePage from '../components/profile/EnhancedProfilePage';

/**
 * Profile Page Component
 * Enhanced profile management page with analytics, subscription tracking, and comprehensive user features
 */
function ProfileContent() {
  return (
    <div className="min-h-screen bg-gray-50">
      <EnhancedProfilePage 
        showAnalytics={true}
        showSubscription={true} 
        showNotifications={true}
        compact={false}
      />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute requiredAuth={true}>
      <ProfileContent />
    </ProtectedRoute>
  );
}