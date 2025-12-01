import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { b2bService, type WebhookResponse, type WebhookCreateRequest } from '../services/b2bService';

const AVAILABLE_EVENTS = [
  { value: 'listing.created', label: 'Listing Created', description: 'New listing is created' },
  { value: 'listing.updated', label: 'Listing Updated', description: 'Listing details are updated' },
  { value: 'listing.status_changed', label: 'Listing Status Changed', description: 'Listing status is changed' },
  { value: 'transaction.created', label: 'Transaction Created', description: 'New transaction is created' },
  { value: 'transaction.completed', label: 'Transaction Completed', description: 'Transaction is completed' },
  { value: 'transaction.cancelled', label: 'Transaction Cancelled', description: 'Transaction is cancelled' },
  { value: 'payment.completed', label: 'Payment Completed', description: 'Payment is processed' },
  { value: 'delivery.scheduled', label: 'Delivery Scheduled', description: 'Delivery is scheduled' },
  { value: 'delivery.completed', label: 'Delivery Completed', description: 'Delivery is completed' }
];

const WebhookManagement: React.FC = () => {
  const [webhooks, setWebhooks] = useState<WebhookResponse[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [testing, setTesting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Mock partner ID - in a real app, this would come from authentication
  const partnerId = 1;

  const [formData, setFormData] = useState<WebhookCreateRequest>({
    webhookName: '',
    endpointUrl: '',
    eventTypes: [],
    description: '',
    retryAttempts: 3,
    timeoutSeconds: 30,
    headers: {}
  });

  useEffect(() => {
    loadWebhooks();
  }, [partnerId]);

  const loadWebhooks = async () => {
    try {
      setLoading(true);
      const response = await b2bService.getWebhooks(partnerId);
      if (response.success) {
        setWebhooks(response.data.data || []);
      }
    } catch (err) {
      setError('Failed to load webhooks');
      console.error('Error loading webhooks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);

    try {
      const response = await b2bService.createWebhook(partnerId, formData);
      if (response.success) {
        setShowCreateForm(false);
        setFormData({
          webhookName: '',
          endpointUrl: '',
          eventTypes: [],
          description: '',
          retryAttempts: 3,
          timeoutSeconds: 30,
          headers: {}
        });
        // Reload the webhooks list
        loadWebhooks();
      } else {
        setError(response.error || 'Failed to create webhook');
      }
    } catch (err) {
      setError('Network error. Please try again.');
      console.error('Create webhook error:', err);
    } finally {
      setCreating(false);
    }
  };

  const handleTestWebhook = async (webhookId: number) => {
    setTesting(webhookId);
    try {
      const response = await b2bService.testWebhook(partnerId, webhookId);
      if (response.success) {
        // You might want to show a success message here
        alert('Webhook test sent successfully!');
      } else {
        alert('Webhook test failed: ' + (response.error || 'Unknown error'));
      }
    } catch (err) {
      alert('Network error during webhook test');
      console.error('Test webhook error:', err);
    } finally {
      setTesting(null);
    }
  };

  const handleEventTypeChange = (eventType: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      eventTypes: checked 
        ? [...prev.eventTypes, eventType]
        : prev.eventTypes.filter(type => type !== eventType)
    }));
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800';
      case 'INACTIVE':
        return 'bg-yellow-100 text-yellow-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading webhooks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Webhook Management</h1>
          <p className="mt-2 text-gray-600">
            Configure webhooks to receive real-time notifications from Linka
          </p>
        </div>

        {/* Create Webhook Form */}
        {showCreateForm && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Create New Webhook</CardTitle>
                  <CardDescription>
                    Set up a new webhook endpoint to receive event notifications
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
              <form onSubmit={handleCreateWebhook} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Webhook Name *
                    </label>
                    <Input
                      type="text"
                      value={formData.webhookName}
                      onChange={(e) => setFormData(prev => ({ ...prev, webhookName: e.target.value }))}
                      placeholder="e.g., Order Notifications"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Endpoint URL *
                    </label>
                    <Input
                      type="url"
                      value={formData.endpointUrl}
                      onChange={(e) => setFormData(prev => ({ ...prev, endpointUrl: e.target.value }))}
                      placeholder="https://your-domain.com/webhooks/orders"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe what this webhook will be used for..."
                    rows={3}
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Event Types * (Select at least one)
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {AVAILABLE_EVENTS.map(event => (
                      <div key={event.value} className="flex items-start space-x-2">
                        <input
                          type="checkbox"
                          id={event.value}
                          checked={formData.eventTypes.includes(event.value)}
                          onChange={(e) => handleEventTypeChange(event.value, e.target.checked)}
                          className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <div className="flex-1">
                          <label htmlFor={event.value} className="text-sm font-medium text-gray-900 cursor-pointer">
                            {event.label}
                          </label>
                          <p className="text-xs text-gray-500">{event.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Retry Attempts
                    </label>
                    <Input
                      type="number"
                      value={formData.retryAttempts}
                      onChange={(e) => setFormData(prev => ({ ...prev, retryAttempts: parseInt(e.target.value) }))}
                      min="1"
                      max="10"
                    />
                    <p className="text-xs text-gray-500 mt-1">Number of retry attempts on failure</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Timeout (seconds)
                    </label>
                    <Input
                      type="number"
                      value={formData.timeoutSeconds}
                      onChange={(e) => setFormData(prev => ({ ...prev, timeoutSeconds: parseInt(e.target.value) }))}
                      min="5"
                      max="300"
                    />
                    <p className="text-xs text-gray-500 mt-1">Request timeout duration</p>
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
                    disabled={creating || formData.eventTypes.length === 0}
                    className="flex-1"
                  >
                    {creating ? 'Creating...' : 'Create Webhook'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Webhooks List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Your Webhooks</CardTitle>
                <CardDescription>
                  Manage your webhook endpoints for real-time notifications
                </CardDescription>
              </div>
              <Button onClick={() => setShowCreateForm(true)}>
                <svg className="-ml-1 mr-2 h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Create Webhook
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {webhooks.length === 0 ? (
              <div className="text-center py-12">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4 19h10a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No webhooks yet</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by creating your first webhook endpoint.</p>
                <div className="mt-6">
                  <Button onClick={() => setShowCreateForm(true)}>
                    <svg className="-ml-1 mr-2 h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                    Create Webhook
                  </Button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">URL</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Events</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Success Rate</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deliveries</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {webhooks.map((webhook) => (
                      <tr key={webhook.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{webhook.webhookName}</div>
                          {webhook.description && (
                            <div className="text-sm text-gray-500">{webhook.description}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <code className="text-sm text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded">
                            {webhook.endpointUrl}
                          </code>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">
                            {webhook.eventTypes.slice(0, 2).map(event => (
                              <span key={event} className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mr-1 mb-1">
                                {event.replace('.', ' ')}
                              </span>
                            ))}
                            {webhook.eventTypes.length > 2 && (
                              <span className="text-gray-500 text-xs">
                                +{webhook.eventTypes.length - 2} more
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(webhook.status)}`}>
                            {webhook.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center">
                            <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                              <div
                                className={`h-2 rounded-full ${
                                  webhook.successRate >= 95 ? 'bg-green-500' :
                                  webhook.successRate >= 80 ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                                style={{ width: `${webhook.successRate}%` }}
                              ></div>
                            </div>
                            {webhook.successRate.toFixed(1)}%
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {webhook.successfulDeliveries}/{webhook.totalDeliveries}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(webhook.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleTestWebhook(webhook.id)}
                            disabled={testing === webhook.id}
                          >
                            {testing === webhook.id ? 'Testing...' : 'Test'}
                          </Button>
                          <Button variant="outline" size="sm">
                            View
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

export default WebhookManagement;