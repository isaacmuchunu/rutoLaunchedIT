import React from 'react';

const PromiseCard = ({ promise, onClick }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'fulfilled': return 'bg-green-100 text-green-800';
      case 'partially-fulfilled': return 'bg-yellow-100 text-yellow-800';
      case 'broken': return 'bg-red-100 text-red-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-yellow-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-500';
    }
  };

  return (
    <div
      className={`bg-white rounded-lg shadow-md p-4 cursor-pointer hover:shadow-lg transition duration-300 border-l-4 ${getPriorityColor(promise.priority)}`}
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-xl font-semibold text-gray-900 line-clamp-2">{promise.title}</h3>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(promise.status)}`}>
          {promise.status.replace('-', ' ')}
        </span>
      </div>

      <p className="text-gray-600 mb-2 line-clamp-3">{promise.description}</p>

      <div className="space-y-1 text-sm text-gray-500">
        <p><span className="font-medium">Category:</span> {promise.category}</p>
        <p><span className="font-medium">Date Made:</span> {new Date(promise.dateMade).toLocaleDateString()}</p>
        {promise.deadline && (
          <p><span className="font-medium">Deadline:</span> {new Date(promise.deadline).toLocaleDateString()}</p>
        )}
        {promise.sources && promise.sources.length > 0 && (
          <p><span className="font-medium">Sources:</span> {promise.sources.length}</p>
        )}
      </div>

      {promise.evidence && promise.evidence.length > 0 && (
        <div className="mt-2 text-sm text-gray-500">
          <span className="font-medium">Evidence:</span> {promise.evidence.length} items
        </div>
      )}

      <div className="mt-3 flex justify-between items-center text-xs text-gray-400">
        <span>By: {promise.createdBy?.username || 'Unknown'}</span>
        <span>Views: {promise.viewCount || 0}</span>
      </div>
    </div>
  );
};

export default PromiseCard;