import React from 'react';

function TestApp() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-blue-600 mb-4">LinkA Frontend</h1>
        <p className="text-gray-600">The application is working!</p>
        <div className="mt-8">
          <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
            Test Button
          </button>
        </div>
      </div>
    </div>
  );
}

export default TestApp;