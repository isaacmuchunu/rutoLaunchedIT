import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const PromiseDetailPage = () => {
  const { id } = useParams();
  const [promise, setPromise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);

  useEffect(() => {
    fetchPromise();
  }, [id]);

  const fetchPromise = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/promises/${id}`);
      setPromise(response.data.data);
    } catch (error) {
      console.error('Error fetching promise:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (voteType) => {
    try {
      setVoting(true);
      await axios.post(`http://localhost:5000/api/promises/${id}/vote`, { voteType });
      await fetchPromise(); // Refresh data
    } catch (error) {
      console.error('Error voting:', error);
    } finally {
      setVoting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'fulfilled': return 'bg-green-100 text-green-800';
      case 'partially-fulfilled': return 'bg-yellow-100 text-yellow-800';
      case 'broken': return 'bg-red-100 text-red-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="container mx-auto p-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-64 bg-gray-200 rounded mb-4"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!promise) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="container mx-auto p-4 text-center">
          <h1 className="text-2xl font-bold mb-4">Promise Not Found</h1>
          <p>The promise you're looking for doesn't exist.</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="container mx-auto p-4 max-w-4xl">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <h1 className="text-3xl font-bold text-gray-900">{promise.title}</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(promise.status)}`}>
              {promise.status.replace('-', ' ')}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h2 className="text-xl font-semibold mb-3">Promise Details</h2>
              <div className="space-y-2">
                <p><span className="font-medium">Category:</span> {promise.category}</p>
                <p><span className="font-medium">Date Made:</span> {new Date(promise.dateMade).toLocaleDateString()}</p>
                {promise.deadline && (
                  <p><span className="font-medium">Deadline:</span> {new Date(promise.deadline).toLocaleDateString()}</p>
                )}
                <p><span className="font-medium">Priority:</span> {promise.priority}</p>
                <p><span className="font-medium">Created by:</span> {promise.createdBy?.username || 'Unknown'}</p>
                <p><span className="font-medium">Views:</span> {promise.viewCount}</p>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-3">Description</h2>
              <p className="text-gray-700 leading-relaxed">{promise.description}</p>
            </div>
          </div>

          {/* Voting Section */}
          <div className="border-t pt-6">
            <h2 className="text-xl font-semibold mb-4">Community Verification</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <button
                onClick={() => handleVote('fulfilled')}
                disabled={voting}
                className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded disabled:opacity-50"
              >
                Mark as Fulfilled ({promise.votes?.fulfilled || 0})
              </button>
              <button
                onClick={() => handleVote('broken')}
                disabled={voting}
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-4 rounded disabled:opacity-50"
              >
                Mark as Broken ({promise.votes?.broken || 0})
              </button>
              <button
                onClick={() => handleVote('uncertain')}
                disabled={voting}
                className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded disabled:opacity-50"
              >
                Uncertain ({promise.votes?.uncertain || 0})
              </button>
            </div>
            <p className="text-sm text-gray-600">
              Total votes: {promise.totalVotes || 0}
            </p>
          </div>

          {/* Sources */}
          {promise.sources && promise.sources.length > 0 && (
            <div className="border-t pt-6 mt-6">
              <h2 className="text-xl font-semibold mb-4">Sources</h2>
              <div className="space-y-2">
                {promise.sources.map((source, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                      {source.title || source.url}
                    </a>
                    {source.date && (
                      <span className="text-sm text-gray-500">
                        ({new Date(source.date).toLocaleDateString()})
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Evidence */}
          {promise.evidence && promise.evidence.length > 0 && (
            <div className="border-t pt-6 mt-6">
              <h2 className="text-xl font-semibold mb-4">Evidence</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {promise.evidence.map((item, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium capitalize">{item.type}</span>
                      {item.verified && (
                        <span className="text-green-600 text-sm">✓ Verified</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 text-sm underline"
                    >
                      View Evidence
                    </a>
                    <p className="text-xs text-gray-500 mt-1">
                      Added: {new Date(item.date).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PromiseDetailPage;