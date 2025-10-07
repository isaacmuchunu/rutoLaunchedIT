import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PropTypes from 'prop-types';

const PromiseModal = ({ promise, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'economy',
    dateMade: '',
    deadline: '',
    priority: 'medium'
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  useEffect(() => {
    if (promise) {
      setFormData({
        title: promise.title || '',
        description: promise.description || '',
        category: promise.category || 'economy',
        dateMade: promise.dateMade ? new Date(promise.dateMade).toISOString().split('T')[0] : '',
        deadline: promise.deadline ? new Date(promise.deadline).toISOString().split('T')[0] : '',
        priority: promise.priority || 'medium'
      });
    }
  }, [promise]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Promise title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.dateMade) newErrors.dateMade = 'Date made is required';
    if (!formData.category) newErrors.category = 'Category is required';

    // Validate deadline is after date made
    if (formData.deadline && formData.dateMade) {
      const deadlineDate = new Date(formData.deadline);
      const dateMade = new Date(formData.dateMade);
      if (deadlineDate <= dateMade) {
        newErrors.deadline = 'Deadline must be after the date the promise was made';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (!validateForm()) {
      setIsLoading(false);
      return;
    }

    try {
      const dataToSend = {
        ...formData,
        dateMade: new Date(formData.dateMade).toISOString(),
        deadline: formData.deadline ? new Date(formData.deadline).toISOString() : null
      };

      if (promise) {
        await axios.put(`http://localhost:5000/api/promises/${promise._id}`, dataToSend);
      } else {
        await axios.post('http://localhost:5000/api/promises', dataToSend);
      }

      onSave();
      showNotification('Promise saved successfully');
    } catch (error) {
      console.error('Error saving promise:', error);
      const errorMessage = error.response?.data?.error || 'Error saving promise';
      showNotification(errorMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: '' }), 3000);
  };

  useEffect(() => {
    const handleEsc = (event) => {
      if (event.keyCode === 27) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const categories = [
    'economy', 'health', 'education', 'security', 'infrastructure',
    'environment', 'social', 'international'
  ];

  return (
    <div
      className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-bold mb-4">{promise ? 'Edit Promise' : 'Add New Promise'}</h3>

        {notification.show && (
          <div className={`p-4 rounded-md mb-4 ${notification.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            {notification.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="title">
              Promise Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="Enter the promise title"
              required
            />
            {errors.title && <p className="text-red-500 text-xs italic mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="description">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="Describe the promise in detail"
              rows="4"
              required
            />
            {errors.description && <p className="text-red-500 text-xs italic mt-1">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="category">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                required
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
              {errors.category && <p className="text-red-500 text-xs italic mt-1">{errors.category}</p>}
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="priority">
                Priority
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="dateMade">
                Date Made *
              </label>
              <input
                type="date"
                name="dateMade"
                value={formData.dateMade}
                onChange={handleChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                required
              />
              {errors.dateMade && <p className="text-red-500 text-xs italic mt-1">{errors.dateMade}</p>}
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="deadline">
                Deadline (Optional)
              </label>
              <input
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              />
              {errors.deadline && <p className="text-red-500 text-xs italic mt-1">{errors.deadline}</p>}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? 'Saving...' : 'Save Promise'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

PromiseModal.propTypes = {
  promise: PropTypes.shape({
    _id: PropTypes.string,
    title: String,
    description: String,
    category: String,
    dateMade: String,
    deadline: String,
    priority: String
  }),
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired
};

export default PromiseModal;