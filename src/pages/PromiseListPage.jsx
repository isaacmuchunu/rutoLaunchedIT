import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import PromiseList from '../components/PromiseList';
import PromiseModal from '../components/PromiseModal';
import AdvancedSearch from '../components/AdvancedSearch';
import Footer from '../components/Footer';
import { AuthContext } from '../context/AuthContext';

const PromiseListPage = () => {
  const { user } = useContext(AuthContext);
  const [promises, setPromises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPromise, setSelectedPromise] = useState(null);
  const [searchFilters, setSearchFilters] = useState({});
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchPromises();
  }, [searchFilters, pagination.page]);

  const fetchPromises = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      // Add search filters
      Object.entries(searchFilters).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          params.append(key, value);
        }
      });

      // Add pagination
      params.append('page', pagination.page);
      params.append('limit', pagination.limit);

      const response = await axios.get(`/api/promises?${params}`);
      setPromises(response.data.data || []);
      setPagination(prev => ({
        ...prev,
        total: response.data.pagination.total,
        pages: response.data.pagination.pages
      }));
    } catch (error) {
      console.error('Error fetching promises:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (promise = null) => {
    setSelectedPromise(promise);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setSelectedPromise(null);
    setIsModalOpen(false);
  };

  const handleSearch = (filters) => {
    setSearchFilters(filters);
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  };

  const loadMore = () => {
    if (pagination.page < pagination.pages) {
      setPagination(prev => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const canAddPromise = user && user.role !== 'visitor';

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="container mx-auto p-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Political Promises</h1>
          {canAddPromise && (
            <button
              onClick={() => openModal()}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Add New Promise
            </button>
          )}
        </div>

        {/* Advanced Search */}
        <AdvancedSearch onSearch={handleSearch} />

        {/* Results */}
        <div className="mb-4">
          <p className="text-gray-600">
            {pagination.total} promise{pagination.total !== 1 ? 's' : ''} found
          </p>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading promises...</p>
          </div>
        ) : (
          <>
            <PromiseList promises={promises} onPromiseClick={openModal} />

            {/* Load More */}
            {pagination.page < pagination.pages && (
              <div className="text-center mt-8">
                <button
                  onClick={loadMore}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-lg transition-colors"
                >
                  Load More Promises
                </button>
              </div>
            )}
          </>
        )}

        {isModalOpen && (
          <PromiseModal
            promise={selectedPromise}
            onClose={closeModal}
            onSave={() => {
              closeModal();
              fetchPromises();
            }}
          />
        )}
      </main>
      <Footer />
    </div>
  );
};

export default PromiseListPage;