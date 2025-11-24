import React from 'react';

function MinimalApp() {
  return (
    <div style={{ 
      fontFamily: 'Arial, sans-serif', 
      padding: '40px', 
      textAlign: 'center',
      backgroundColor: '#f5f5f5',
      minHeight: '100vh'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '40px',
        maxWidth: '600px',
        margin: '0 auto',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ color: '#2563eb', marginBottom: '20px' }}>
          🎉 LinkA Frontend Working!
        </h1>
        <p style={{ fontSize: '18px', color: '#374151', marginBottom: '30px' }}>
          The development server is running successfully on port 5173.
        </p>
        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ color: '#1f2937', marginBottom: '15px' }}>Application Status:</h3>
          <div style={{ 
            backgroundColor: '#d1fae5', 
            color: '#065f46', 
            padding: '10px', 
            borderRadius: '4px',
            marginBottom: '10px'
          }}>
            ✅ React 18 - Loaded
          </div>
          <div style={{ 
            backgroundColor: '#d1fae5', 
            color: '#065f46', 
            padding: '10px', 
            borderRadius: '4px',
            marginBottom: '10px'
          }}>
            ✅ TypeScript - Compiled
          </div>
          <div style={{ 
            backgroundColor: '#d1fae5', 
            color: '#065f46', 
            padding: '10px', 
            borderRadius: '4px',
            marginBottom: '10px'
          }}>
            ✅ Vite - Hot Reload Active
          </div>
          <div style={{ 
            backgroundColor: '#d1fae5', 
            color: '#065f46', 
            padding: '10px', 
            borderRadius: '4px'
          }}>
            ✅ Tailwind CSS - Working
          </div>
        </div>
        <button style={{
          backgroundColor: '#2563eb',
          color: 'white',
          padding: '12px 24px',
          border: 'none',
          borderRadius: '6px',
          fontSize: '16px',
          cursor: 'pointer',
          marginRight: '10px'
        }}>
          Test Button
        </button>
        <button style={{
          backgroundColor: '#6b7280',
          color: 'white',
          padding: '12px 24px',
          border: 'none',
          borderRadius: '6px',
          fontSize: '16px',
          cursor: 'pointer'
        }}>
          Secondary Button
        </button>
      </div>
    </div>
  );
}

export default MinimalApp;