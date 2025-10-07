import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PropTypes from 'prop-types';

const ProjectModal = ({ project, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    amountAllocated: '',
    launchDates: '',
    images: ''
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name,
        description: project.description,
        location: project.location,
        amountAllocated: project.amountAllocated,
        launchDates: project.launchDates.join(', '),
        images: project.images.join(', ')
      });
    }
  }, [project]);

  const validateDates = (dateString) => {
    const dates = dateString.split(',').map(date => date.trim());
    return dates.every(date => !isNaN(Date.parse(date)));
  };

  const handleChange = (e) => {
    if (e.target.name === 'launchDates' && !validateDates(e.target.value)) {
      setErrors(prev => ({ ...prev, launchDates: 'Please enter valid dates separated by commas' }));
      return;
    }
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Project name is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (isNaN(formData.amountAllocated) || formData.amountAllocated <= 0) {
      newErrors.amountAllocated = 'Please enter a valid amount';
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
        launchDates: formData.launchDates.split(',').map(date => date.trim()),
        images: formData.images.split(',').map(url => url.trim()),
        amountAllocated: Number(formData.amountAllocated)
      };

      if (project) {
        await axios.put(`http://localhost:5000/api/projects/${project._id}`, dataToSend);
      } else {
        await axios.post('http://localhost:5000/api/projects', dataToSend);
      }
      onSave();
      showNotification('Project saved successfully');
    } catch (error) {
      console.error('Error saving project:', error);
      showNotification('Error saving project', 'error');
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

  return (
    <div 
      className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <h3 className="text-lg font-bold mb-4">{project ? 'Edit Project' : 'Add New Project'}</h3>
        {notification.show && (
          <div className={`p-4 rounded-md mb-4 ${notification.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            {notification.message}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
              Project Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              required
            />
            {errors.name && <p className="text-red-500 text-xs italic">{errors.name}</p>}
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="description">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              required
              rows="4"
            />
            {errors.description && <p className="text-red-500 text-xs italic">{errors.description}</p>}
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="amountAllocated">
              Amount Allocated
            </label>
            <input
              type="number"
              name="amountAllocated"
              value={formData.amountAllocated}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              required
            />
          </div>
          {/* Add similar input fields for description, location, amountAllocated, launchDates, and images */}
          <div className="flex items-center justify-between">
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
              Save
            </button>
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

ProjectModal.propTypes = {
  project: PropTypes.shape({
    _id: PropTypes.string,
    name: PropTypes.string,
    description: PropTypes.string,
    location: PropTypes.string,
    amountAllocated: PropTypes.number,
    launchDates: PropTypes.arrayOf(PropTypes.string),
    images: PropTypes.arrayOf(PropTypes.string)
  }),
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired
};

export default ProjectModal;