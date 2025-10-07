import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Stats = ({ promises }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/stats/overview');
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      // Fallback to local calculation
      const localStats = {
        totalPromises: promises.length,
        fulfillmentRate: promises.length > 0 ?
          (promises.filter(p => ['fulfilled', 'partially-fulfilled'].includes(p.status)).length / promises.length * 100).toFixed(1) : 0,
        brokenRate: promises.length > 0 ?
          (promises.filter(p => p.status === 'broken').length / promises.length * 100).toFixed(1) : 0
      };
      setStats(localStats);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg p-6 mb-8">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="text-center">
                <div className="h-12 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="stats" className="bg-white shadow rounded-lg p-6 mb-8">
      <h2 className="text-2xl font-bold mb-4">Promise Statistics</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="text-center">
          <p className="text-4xl font-bold text-blue-600">{stats?.totalPromises || 0}</p>
          <p className="text-gray-600">Total Promises</p>
        </div>
        <div className="text-center">
          <p className="text-4xl font-bold text-green-600">{stats?.fulfillmentRate || 0}%</p>
          <p className="text-gray-600">Fulfillment Rate</p>
        </div>
        <div className="text-center">
          <p className="text-4xl font-bold text-red-600">{stats?.brokenRate || 0}%</p>
          <p className="text-gray-600">Broken Promises</p>
        </div>
        <div className="text-center">
          <p className="text-4xl font-bold text-purple-600">{stats?.totalUsers || 0}</p>
          <p className="text-gray-600">Active Users</p>
        </div>
      </div>

      {stats?.statusBreakdown && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-3">Status Breakdown</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {stats.statusBreakdown.map(item => (
              <div key={item._id} className="text-center p-2 bg-gray-50 rounded">
                <p className="font-semibold">{item.count}</p>
                <p className="text-sm text-gray-600 capitalize">{item._id.replace('-', ' ')}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Stats;