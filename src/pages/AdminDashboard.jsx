import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaUsers, FaFileAlt, FaClock, FaFlag, FaCheck, FaTimes } from 'react-icons/fa';

// Import template components
import AdminHeader from '../components/AdminHeader';
import AdminSidebar from '../components/AdminSidebar';
import DashboardCard01 from '../components/dashboard-cards/DashboardCard01';
import DashboardCard02 from '../components/dashboard-cards/DashboardCard02';
import DashboardCard03 from '../components/dashboard-cards/DashboardCard03';
import DashboardCard04 from '../components/dashboard-cards/DashboardCard04';
import DashboardCard05 from '../components/dashboard-cards/DashboardCard05';
import DashboardCard06 from '../components/dashboard-cards/DashboardCard06';
import DashboardCard07 from '../components/dashboard-cards/DashboardCard07';
import DashboardCard08 from '../components/dashboard-cards/DashboardCard08';
import DashboardCard09 from '../components/dashboard-cards/DashboardCard09';
import DashboardCard10 from '../components/dashboard-cards/DashboardCard10';
import DashboardCard11 from '../components/dashboard-cards/DashboardCard11';
import DashboardCard12 from '../components/dashboard-cards/DashboardCard12';
import DashboardCard13 from '../components/dashboard-cards/DashboardCard13';

const AdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/dashboard');
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModeratePromise = async (id, action) => {
    try {
      await axios.patch(`/api/admin/promises/${id}/moderate`, { action });
      // Refresh data
      fetchDashboardData();
    } catch (error) {
      console.error('Error moderating promise:', error);
    }
  };

  const handleModerateComment = async (id, action) => {
    try {
      await axios.patch(`/api/admin/comments/${id}/moderate`, { action });
      // Refresh data
      fetchDashboardData();
    } catch (error) {
      console.error('Error moderating comment:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
        <AdminSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <div className="flex flex-col flex-1 overflow-hidden">
          <AdminHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
          <main className="flex-1 overflow-y-auto p-4">
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <AdminSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <AdminHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 overflow-y-auto p-4">
          <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

          {/* Tab Navigation */}
          <div className="mb-6">
            <nav className="flex space-x-4">
              {['overview', 'moderation', 'analytics'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg font-medium ${
                    activeTab === tab
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>
          </div>

        {activeTab === 'overview' && dashboardData && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xs">
                <div className="flex items-center">
                  <FaUsers className="text-blue-500 mr-3" size={24} />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400">Total Users</h3>
                    <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{dashboardData.overview.totalUsers}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xs">
                <div className="flex items-center">
                  <FaFileAlt className="text-green-500 mr-3" size={24} />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400">Total Promises</h3>
                    <p className="text-3xl font-bold text-green-600 dark:text-green-400">{dashboardData.overview.totalPromises}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xs">
                <div className="flex items-center">
                  <FaClock className="text-yellow-500 mr-3" size={24} />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400">Pending Review</h3>
                    <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{dashboardData.overview.pendingPromises}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xs">
                <div className="flex items-center">
                  <FaFlag className="text-red-500 mr-3" size={24} />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400">Pending Comments</h3>
                    <p className="text-3xl font-bold text-red-600 dark:text-red-400">{dashboardData.overview.pendingComments}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xs">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Recent Promises</h2>
                <div className="space-y-3">
                  {dashboardData.recent.promises.map((promise) => (
                    <div key={promise._id} className="flex justify-between items-center p-3 border border-gray-200 dark:border-gray-700 rounded">
                      <div>
                        <p className="font-medium truncate max-w-xs text-gray-800 dark:text-gray-100">{promise.title}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">by {promise.createdBy?.username || 'Unknown'}</p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleModeratePromise(promise._id, 'verified')}
                          className="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                          title="Verify"
                        >
                          <FaCheck size={14} />
                        </button>
                        <button
                          onClick={() => handleModeratePromise(promise._id, 'disputed')}
                          className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                          title="Dispute"
                        >
                          <FaTimes size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xs">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Recent Comments</h2>
                <div className="space-y-3">
                  {dashboardData.recent.comments.map((comment) => (
                    <div key={comment._id} className="flex justify-between items-center p-3 border border-gray-200 dark:border-gray-700 rounded">
                      <div>
                        <p className="font-medium truncate max-w-xs text-gray-800 dark:text-gray-100">{comment.content.substring(0, 50)}...</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">by {comment.author?.username || 'Unknown'}</p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleModerateComment(comment._id, 'approve')}
                          className="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                          title="Approve"
                        >
                          <FaCheck size={14} />
                        </button>
                        <button
                          onClick={() => handleModerateComment(comment._id, 'reject')}
                          className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                          title="Reject"
                        >
                          <FaTimes size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'moderation' && (
          <div className="space-y-6">
            {/* Content Moderation Tools */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xs">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Content Moderation</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium mb-3 text-gray-800 dark:text-gray-100">Promise Verification</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Review and verify promise claims with evidence.
                  </p>
                  <button
                    onClick={() => window.location.href = '/admin/promises/pending'}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    Review Pending Promises
                  </button>
                </div>
                <div>
                  <h3 className="font-medium mb-3 text-gray-800 dark:text-gray-100">Comment Moderation</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Moderate user comments and discussions.
                  </p>
                  <button
                    onClick={() => window.location.href = '/admin/comments/pending'}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  >
                    Review Pending Comments
                  </button>
                </div>
              </div>
            </div>

            {/* User Management */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xs">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">User Management</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => window.location.href = '/admin/users'}
                  className="bg-purple-600 text-white p-3 rounded hover:bg-purple-700"
                >
                  Manage Users
                </button>
                <button
                  onClick={() => window.location.href = '/admin/reports/user-activity'}
                  className="bg-indigo-600 text-white p-3 rounded hover:bg-indigo-700"
                >
                  User Activity Reports
                </button>
                <button
                  onClick={() => window.location.href = '/admin/reports/content-stats'}
                  className="bg-teal-600 text-white p-3 rounded hover:bg-teal-700"
                >
                  Content Statistics
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {/* Analytics Overview */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xs">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Analytics Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium mb-2 text-gray-800 dark:text-gray-100">Content Statistics</h3>
                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex justify-between">
                      <span>Verified Promises:</span>
                      <span className="font-medium">{dashboardData.moderation.promiseStats?.verified || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Disputed Promises:</span>
                      <span className="font-medium">{dashboardData.moderation.promiseStats?.disputed || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Approved Comments:</span>
                      <span className="font-medium">{dashboardData.moderation.commentStats?.approved || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Rejected Comments:</span>
                      <span className="font-medium">{dashboardData.moderation.commentStats?.rejected || 0}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-medium mb-2 text-gray-800 dark:text-gray-100">Quick Actions</h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => window.location.href = '/exports'}
                      className="w-full text-left bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 px-3 py-2 rounded text-sm text-gray-800 dark:text-gray-100"
                    >
                      Export Data
                    </button>
                    <button
                      onClick={() => window.location.href = '/admin/reports/user-activity'}
                      className="w-full text-left bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 px-3 py-2 rounded text-sm text-gray-800 dark:text-gray-100"
                    >
                      View User Reports
                    </button>
                    <button
                      onClick={() => window.location.href = '/admin/reports/content-stats'}
                      className="w-full text-left bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 px-3 py-2 rounded text-sm text-gray-800 dark:text-gray-100"
                    >
                      Content Analytics
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;