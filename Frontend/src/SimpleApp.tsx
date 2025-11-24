import React from 'react';

function SimpleApp() {
  return (
    <div style={{ 
      fontFamily: 'Arial, sans-serif', 
      padding: '40px', 
      textAlign: 'center',
      backgroundColor: '#f0f8ff',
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
          🎉 LinkA React App Working!
        </h1>
        <p style={{ fontSize: '18px', color: '#374151', marginBottom: '30px' }}>
          The React application has loaded successfully.
        </p>
        <div style={{ 
          backgroundColor: '#d1fae5', 
          color: '#065f46', 
          padding: '20px', 
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          ✅ React 18 Rendering Successfully<br />
          ✅ JavaScript Bundle Loading<br />
          ✅ Vite Development Server Active
        </div>
        <button style={{
          backgroundColor: '#2563eb',
          color: 'white',
          padding: '12px 24px',
          border: 'none',
          borderRadius: '6px',
          fontSize: '16px',
          cursor: 'pointer'
        }} onClick={() => alert('🎉 React is working perfectly!')}>
          Test React Functionality
        </button>
      </div>
    </div>
  );
}

export default SimpleApp;