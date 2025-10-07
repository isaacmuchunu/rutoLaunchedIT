import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaBell, FaPlus, FaTimes, FaToggleOn, FaToggleOff, FaSpinner } from 'react-icons/fa';

const SubscriptionManager = ({ currentUser }) => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSubscription, setNewSubscription] = useState({
    type: 'promise',
    targetId: '',
    frequency: 'immediate',
    notificationTypes: []
  });
  const [availableTargets, setAvailableTargets] = useState({
    promises: [],
    categories: [
      { id: 'economy', name: 'Economy' },
      { id: 'health', name: 'Health' },
      { id: 'education', name: 'Education' },
      { id: 'security', name: 'Security' },
      { id: 'infrastructure', name: 'Infrastructure' },
      { id: 'environment', name: 'Environment' },
      { id: 'social', name: 'Social' },
      { id: 'international', name: 'International' }
    ]
  });

  const notificationTypeOptions = [
    { value: 'promise_created', label: 'Promise Created' },
    { value: 'promise_updated', label: 'Promise Updated' },
    { value: 'promise_fulfilled', label: 'Promise Fulfilled' },
    { value: 'promise_broken', label: 'Promise Broken' },
    { value: 'comment_added', label: 'Comments Added' },
    { value: 'evidence_added', label: 'Evidence Added' },
    { value: 'vote_milestone', label: 'Vote Milestones' }
  ];

  useEffect(() => {
    if (currentUser) {
      fetchSubscriptions();
      fetchAvailablePromises();
    }
  }, [currentUser]);

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/subscriptions');
      setSubscriptions(response.data.data);
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailablePromises = async () => {
    try {
      const response = await axios.get('/api/promises', {
        params: { limit: 100, sortBy: 'createdAt', sortOrder: 'desc' }
      });
      setAvailableTargets(prev => ({
        ...prev,
        promises: response.data.data
      }));
    } catch (error) {
      console.error('Error fetching promises:', error);
    }
  };

  const handleAddSubscription = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/subscriptions', newSubscription);
      setSubscriptions(prev => [...prev, response.data.data]);
      setNewSubscription({
        type: 'promise',
        targetId: '',
        frequency: 'immediate',
        notificationTypes: []
      });
      setShowAddForm(false);
    } catch (error) {
      console.error('Error adding subscription:', error);
      alert('Failed to add subscription');
    }
  };

  const handleUpdateSubscription = async (id, updates) => {
    try {
      const response = await axios.put(`/api/subscriptions/${id}`, updates);
      setSubscriptions(prev =>
        prev.map(sub => sub._id === id ? response.data.data : sub)
      );
    } catch (error) {
      console.error('Error updating subscription:', error);
      alert('Failed to update subscription');
    }
  };

  const handleDeleteSubscription = async (id) => {
    if (!window.confirm('Are you sure you want to unsubscribe?')) return;

    try {
      await axios.delete(`/api/subscriptions/${id}`);
      setSubscriptions(prev => prev.filter(sub => sub._id !== id));
    } catch (error) {
      console.error('Error deleting subscription:', error);
      alert('Failed to unsubscribe');
    }
  };

  const toggleNotificationType = (subscriptionId, type) => {
    const subscription = subscriptions.find(sub => sub._id === subscriptionId);
    const currentTypes = subscription.notificationTypes || [];
    const newTypes = currentTypes.includes(type)
      ? currentTypes.filter(t => t !== type)
      : [...currentTypes, type];

    handleUpdateSubscription(subscriptionId, { notificationTypes: newTypes });
  };

  const getTargetName = (subscription) => {
    switch (subscription.type) {
      case 'promise':
        return subscription.targetId?.title || 'Unknown Promise';
      case 'category':
        return `Category: ${subscription.targetId}`;
      case 'user':
        return subscription.targetId?.username || 'Unknown User';
      case 'general':
        return 'General Updates';
      default:
        return 'Unknown';
    }
  };

  const getFrequencyLabel = (frequency) => {
    switch (frequency) {
      case 'immediate':
        return 'Immediate';
      case 'daily':
        return 'Daily';
      case 'weekly':
        return 'Weekly';
      case 'monthly':
        return 'Monthly';
      default:
        return frequency;
    }
  };

  if (!currentUser) return null;

  return (
    <div className="subscription-manager">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Notification Subscriptions</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <FaPlus size={14} />
          <span>Add Subscription</span>
        </button>
      </div>

      {/* Add Subscription Form */}
      {showAddForm && (
        <div className="mb-6 bg-gray-50 rounded-lg p-6">
          <form onSubmit={handleAddSubscription}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subscription Type
                </label>
                <select
                  value={newSubscription.type}
                  onChange={(e) => setNewSubscription(prev => ({
                    ...prev,
                    type: e.target.value,
                    targetId: '' // Reset target when type changes
                  }))}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="promise">Specific Promise</option>
                  <option value="category">Category</option>
                  <option value="general">General Updates</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Frequency
                </label>
                <select
                  value={newSubscription.frequency}
                  onChange={(e) => setNewSubscription(prev => ({
                    ...prev,
                    frequency: e.target.value
                  }))}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="immediate">Immediate</option>
                  <option value="daily">Daily Digest</option>
                  <option value="weekly">Weekly Digest</option>
                  <option value="monthly">Monthly Digest</option>
                </select>
              </div>
            </div>

            {/* Target Selection */}
            {newSubscription.type !== 'general' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {newSubscription.type === 'promise' ? 'Select Promise' : 'Select Category'}
                </label>
                <select
                  value={newSubscription.targetId}
                  onChange={(e) => setNewSubscription(prev => ({
                    ...prev,
                    targetId: e.target.value
                  }))}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">
                    Choose {newSubscription.type === 'promise' ? 'a promise' : 'a category'}...
                  </option>
                  {newSubscription.type === 'promise' && availableTargets.promises.map(promise => (
                    <option key={promise._id} value={promise._id}>
                      {promise.title}
                    </option>
                  ))}
                  {newSubscription.type === 'category' && availableTargets.categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Notification Types */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notification Types
              </label>
              <div className="grid grid-cols-2 gap-2">
                {notificationTypeOptions.map(option => (
                  <label key={option.value} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={newSubscription.notificationTypes.includes(option.value)}
                      onChange={(e) => {
                        const types = e.target.checked
                          ? [...newSubscription.notificationTypes, option.value]
                          : newSubscription.notificationTypes.filter(t => t !== option.value);
                        setNewSubscription(prev => ({ ...prev, notificationTypes: types }));
                      }}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Subscribe
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Subscriptions List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <FaSpinner className="animate-spin text-gray-400" size={24} />
        </div>
      ) : subscriptions.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <FaBell className="mx-auto mb-2 text-gray-300" size={32} />
          <p>No subscriptions yet</p>
          <p className="text-sm mt-1">Subscribe to promises, categories, or general updates to stay informed.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {subscriptions.map((subscription) => (
            <div key={subscription._id} className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-medium text-gray-900">
                    {getTargetName(subscription)}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {getFrequencyLabel(subscription.frequency)}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleUpdateSubscription(subscription._id, {
                      isActive: !subscription.isActive
                    })}
                    className={`p-2 rounded ${subscription.isActive ? 'text-green-600' : 'text-gray-400'}`}
                    title={subscription.isActive ? 'Active' : 'Inactive'}
                  >
                    {subscription.isActive ? <FaToggleOn size={20} /> : <FaToggleOff size={20} />}
                  </button>
                  <button
                    onClick={() => handleDeleteSubscription(subscription._id)}
                    className="p-2 text-red-600 hover:text-red-800"
                    title="Unsubscribe"
                  >
                    <FaTimes size={14} />
                  </button>
                </div>
              </div>

              {/* Notification Types */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Notify me about:</p>
                <div className="flex flex-wrap gap-2">
                  {notificationTypeOptions.map(option => (
                    <label key={option.value} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={subscription.notificationTypes?.includes(option.value) || false}
                        onChange={() => toggleNotificationType(subscription._id, option.value)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-xs text-gray-600">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SubscriptionManager;