import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const StatisticsDashboard = () => {
  const [stats, setStats] = useState(null);
  const [timelineData, setTimelineData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllStats();
  }, []);

  const fetchAllStats = async () => {
    try {
      setLoading(true);
      const [overviewRes, timelineRes, categoryRes] = await Promise.all([
        axios.get('http://localhost:5000/api/stats/overview'),
        axios.get('http://localhost:5000/api/stats/timeline'),
        axios.get('http://localhost:5000/api/stats/category-performance')
      ]);

      setStats(overviewRes.data.data);
      setTimelineData(timelineRes.data.data);
      setCategoryData(categoryRes.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="container mx-auto p-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-24 bg-gray-200 rounded"></div>
              ))}
            </div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="container mx-auto p-4">
        <h1 className="text-3xl font-bold mb-6">Statistics Dashboard</h1>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-600">Total Promises</h3>
            <p className="text-3xl font-bold text-blue-600">{stats?.totalPromises || 0}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-600">Fulfillment Rate</h3>
            <p className="text-3xl font-bold text-green-600">{stats?.fulfillmentRate || 0}%</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-600">Broken Promises</h3>
            <p className="text-3xl font-bold text-red-600">{stats?.brokenRate || 0}%</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-600">Active Users</h3>
            <p className="text-3xl font-bold text-purple-600">{stats?.totalUsers || 0}</p>
          </div>
        </div>

        {/* Status Breakdown */}
        {stats?.statusBreakdown && (
          <div className="bg-white p-6 rounded-lg shadow mb-8">
            <h2 className="text-xl font-semibold mb-4">Promise Status Breakdown</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {stats.statusBreakdown.map(item => (
                <div key={item._id} className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{item.count}</div>
                  <div className="text-sm text-gray-600 capitalize">
                    {item._id.replace('-', ' ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Category Performance */}
        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <h2 className="text-xl font-semibold mb-4">Category Performance</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-2 text-left">Category</th>
                  <th className="px-4 py-2 text-center">Total</th>
                  <th className="px-4 py-2 text-center">Fulfilled</th>
                  <th className="px-4 py-2 text-center">Broken</th>
                  <th className="px-4 py-2 text-center">Success Rate</th>
                </tr>
              </thead>
              <tbody>
                {categoryData.map(item => (
                  <tr key={item.category} className="border-t">
                    <td className="px-4 py-2 capitalize">{item.category}</td>
                    <td className="px-4 py-2 text-center">{item.total}</td>
                    <td className="px-4 py-2 text-center text-green-600">{item.fulfilled}</td>
                    <td className="px-4 py-2 text-center text-red-600">{item.broken}</td>
                    <td className="px-4 py-2 text-center font-semibold">
                      {item.fulfillmentRate?.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Timeline Chart Placeholder */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Promise Timeline</h2>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded">
            <p className="text-gray-500">Timeline chart will be implemented with Chart.js</p>
          </div>
          {timelineData.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-gray-600">
                Data points: {timelineData.length} months tracked
              </p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default StatisticsDashboard;