import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { b2bService, type APIKeyResponse, type APIKeyCreateRequest } from '../services/b2bService';

const APIKeyManagement: React.FC = () => {
  const [apiKeys, setApiKeys] = useState<APIKeyResponse[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newApiKey, setNewApiKey] = useState<APIKeyResponse | null>(null);
  const [newApiKeyValue, setNewApiKeyValue] = useState<string | null>(null);

  // Mock partner ID - in a real app, this would come from authentication
  const partnerId = 1;

  const [formData, setFormData] = useState<APIKeyCreateRequest>({
    keyName: '',
    environment: 'DEVELOPMENT',
    description: '',
    rateLimitPerMinute: 60,
    maxRequestsPerDay: 1000,
    allowedIPs: []
  });

  useEffect(() => {
    loadApiKeys();
  }, [partnerId]);

  const loadApiKeys = async () => {
    try {
      setLoading(true);
      const response = await b2bService.getApiKeys(partnerId);
      if (response.success) {
        setApiKeys(response.data.data || []);
      }
    } catch (err) {
      setError('Failed to load API keys');
      console.error('Error loading API keys:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);

    try {
      const response = await b2bService.createApiKey(partnerId, formData);
      if (response.success) {
        setNewApiKey(response.data);
        setNewApiKeyValue(response.data.apiKey || null);
        setShowCreateForm(false);
        setFormData({
          keyName: '',
          environment: 'DEVELOPMENT',
          description: '',
          rateLimitPerMinute: 60,
          maxRequestsPerDay: 1000,
          allowedIPs: []
        });
        // Reload the API keys list
        loadApiKeys();
      } else {
        setError(response.error || 'Failed to create API key');
      }
    } catch (err) {
      setError('Network error. Please try again.');
      console.error('Create API key error:', err);
    } finally {
      setCreating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You might want to add a toast notification here
  };

  const getEnvironmentColor = (environment: string) => {
    return environment === 'PRODUCTION' 
      ? 'bg-green-100 text-green-800' 
      : 'bg-yellow-100 text-yellow-800';
  };

  const getStatusColor = (active: boolean) => {
    return active 
      ? 'bg-green-100 text-green-800' 
      : 'bg-red-100 text-red-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading API keys...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">API Key Management</h1>
          <p className="mt-2 text-gray-600">
            Create and manage API keys for accessing Linka's B2B services
          </p>
        </div>

        {/* New API Key Success Modal */}
        {newApiKey && newApiKeyValue && (
          <Card className="mb-8 border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="text-green-800">🎉 API Key Created Successfully!</CardTitle>
              <CardDescription className="text-green-700">
                Please copy and save your API key. You won't be able to see it again.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">API Key</label>
                  <div className="flex items-center space-x-2">
                    <code className="flex-1 p-3 bg-white border border-green-300 rounded-md text-sm font-mono">
                      {newApiKeyValue}
                    </code>
                    <Button
                      variant="outline"
                      onClick={() => copyToClipboard(newApiKeyValue)}
                      className="shrink-0"
                    >
                      Copy
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm text-green-700">
                  <span>Environment: {newApiKey.environment}</span>
                  <span>Rate Limit: {newApiKey.rateLimitPerMinute} requests/minute</span>
                </div>
                <Button
                  onClick={() => {
                    setNewApiKey(null);
                    setNewApiKeyValue(null);
                  }}
                  className="w-full"
                  variant="outline"
                >
                  I've saved the API key
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Create API Key Form */}
        {showCreateForm && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Create New API Key</CardTitle>
                  <CardDescription>
                    Generate a new API key for your application
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateApiKey} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Key Name *
                    </label>
                    <Input
                      type="text"
                      value={formData.keyName}
                      onChange={(e) => setFormData(prev => ({ ...prev, keyName: e.target.value }))}
                      placeholder="e.g., Production API Key"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Environment *
                    </label>
                    <select
                      value={formData.environment}
                      onChange={(e) => setFormData(prev => ({ ...prev, environment: e.target.value as 'DEVELOPMENT' | 'PRODUCTION' }))}
                      className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="DEVELOPMENT">Development</option>
                      <option value="PRODUCTION">Production</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe what this API key will be used for..."
                    rows={3}
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rate Limit (requests/minute)
                    </label>
                    <Input
                      type="number"
                      value={formData.rateLimitPerMinute}
                      onChange={(e) => setFormData(prev => ({ ...prev, rateLimitPerMinute: parseInt(e.target.value) }))}
                      min="1"
                      max="1000"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Daily Request Limit
                    </label>
                    <Input
                      type="number"
                      value={formData.maxRequestsPerDay}
                      onChange={(e) => setFormData(prev => ({ ...prev, maxRequestsPerDay: parseInt(e.target.value) }))}
                      min="1"
                      max="100000"
                    />
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-md p-4">
                    <div className="flex">
                      <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      <div className="ml-3">
                        <p className="text-sm text-red-800">{error}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreateForm(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={creating}
                    className="flex-1"
                  >
                    {creating ? 'Creating...' : 'Create API Key'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* API Keys List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Your API Keys</CardTitle>
                <CardDescription>
                  Manage your existing API keys for B2B integrations
                </CardDescription>
              </div>
              <Button onClick={() => setShowCreateForm(true)}>
                <svg className="-ml-1 mr-2 h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Create API Key
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {apiKeys.length === 0 ? (
              <div className="text-center py-12">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No API keys yet</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by creating your first API key.</p>
                <div className="mt-6">
                  <Button onClick={() => setShowCreateForm(true)}>
                    <svg className="-ml-1 mr-2 h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                    Create API Key
                  </Button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">API Key</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Environment</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rate Limit</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Daily Limit</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {apiKeys.map((apiKey) => (
                      <tr key={apiKey.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{apiKey.keyName}</div>
                          {apiKey.description && (
                            <div className="text-sm text-gray-500">{apiKey.description}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <code className="text-sm text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded">
                            {apiKey.maskedApiKey}
                          </code>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getEnvironmentColor(apiKey.environment)}`}>
                            {apiKey.environment}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {apiKey.rateLimitPerMinute}/min
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {apiKey.maxRequestsPerDay.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(apiKey.active)}`}>
                            {apiKey.active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(apiKey.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <Button variant="outline" size="sm">
                            View Usage
                          </Button>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default APIKeyManagement;