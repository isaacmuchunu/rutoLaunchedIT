import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import Hero from '../components/Hero';
import Stats from '../components/Stats';
import Footer from '../components/Footer';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const HomePage = () => {
  const [stats, setStats] = useState({
    totalPromises: 0,
    fulfilledPromises: 0,
    brokenPromises: 0,
    pendingPromises: 0,
    categoryData: [],
    monthlyData: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      // In a real app, you'd have a dedicated stats endpoint
      // For now, we'll use mock data that represents what the API would return
      const mockStats = {
        totalPromises: 245,
        fulfilledPromises: 89,
        brokenPromises: 34,
        pendingPromises: 122,
        categoryData: [
          { category: 'Economy', count: 45, fulfilled: 18 },
          { category: 'Health', count: 38, fulfilled: 15 },
          { category: 'Education', count: 52, fulfilled: 22 },
          { category: 'Security', count: 41, fulfilled: 12 },
          { category: 'Infrastructure', count: 35, fulfilled: 14 },
          { category: 'Environment', count: 34, fulfilled: 8 }
        ],
        monthlyData: [
          { month: 'Jan', promises: 12, fulfilled: 3 },
          { month: 'Feb', promises: 18, fulfilled: 5 },
          { month: 'Mar', promises: 15, fulfilled: 7 },
          { month: 'Apr', promises: 22, fulfilled: 9 },
          { month: 'May', promises: 28, fulfilled: 12 },
          { month: 'Jun', promises: 25, fulfilled: 15 }
        ]
      };

      setStats(mockStats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const categoryChartData = {
    labels: stats.categoryData.map(item => item.category),
    datasets: [
      {
        label: 'Total Promises',
        data: stats.categoryData.map(item => item.count),
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
      },
      {
        label: 'Fulfilled',
        data: stats.categoryData.map(item => item.fulfilled),
        backgroundColor: 'rgba(34, 197, 94, 0.5)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 1,
      },
    ],
  };

  const monthlyChartData = {
    labels: stats.monthlyData.map(item => item.month),
    datasets: [
      {
        label: 'New Promises',
        data: stats.monthlyData.map(item => item.promises),
        borderColor: 'rgba(59, 130, 246, 1)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Fulfilled',
        data: stats.monthlyData.map(item => item.fulfilled),
        borderColor: 'rgba(34, 197, 94, 1)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const statusChartData = {
    labels: ['Fulfilled', 'Pending', 'Broken'],
    datasets: [
      {
        data: [stats.fulfilledPromises, stats.pendingPromises, stats.brokenPromises],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(251, 191, 36, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(251, 191, 36, 1)',
          'rgba(239, 68, 68, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return (
    <div>
      <Hero />
      <main className="container mx-auto p-4">
        {/* Statistics Overview */}
        <div className="mb-12">
          <Stats promises={[]} />
        </div>

        {/* Main Content */}
        <div className="text-center py-12 mb-12">
          <h2 className="text-3xl font-bold mb-4">Welcome to Ruto Launched IT</h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Track, verify, and analyze political promises to ensure accountability and transparency in governance.
          </p>
        </div>

        {/* Charts Section */}
        {!loading && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-center mb-8">Promise Analytics</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Status Distribution */}
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4">Promise Status Distribution</h3>
                <div className="h-64">
                  <Doughnut data={statusChartData} options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                      },
                    },
                  }} />
                </div>
              </div>

              {/* Category Breakdown */}
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4">Promises by Category</h3>
                <div className="h-64">
                  <Bar data={categoryChartData} options={chartOptions} />
                </div>
              </div>
            </div>

            {/* Monthly Trends */}
            <div className="bg-white p-6 rounded-lg shadow mb-8">
              <h3 className="text-lg font-semibold mb-4">Monthly Trends</h3>
              <div className="h-64">
                <Line data={monthlyChartData} options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'top',
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                    },
                  },
                }} />
              </div>
            </div>
          </div>
        )}

        {/* Features Section with Undraw Illustrations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="text-center p-6 bg-white rounded-lg shadow">
            <div className="mb-4">
              <img
                src="https://illustrations.popsy.co/white/target.svg"
                alt="Track Promises"
                className="w-24 h-24 mx-auto"
              />
            </div>
            <h3 className="text-xl font-semibold mb-3">Track Promises</h3>
            <p className="text-gray-600">
              Monitor all political commitments with detailed information, timelines, and progress tracking.
            </p>
          </div>

          <div className="text-center p-6 bg-white rounded-lg shadow">
            <div className="mb-4">
              <img
                src="https://illustrations.popsy.co/white/team-spirit.svg"
                alt="Community Verification"
                className="w-24 h-24 mx-auto"
              />
            </div>
            <h3 className="text-xl font-semibold mb-3">Community Verification</h3>
            <p className="text-gray-600">
              Crowdsource verification of promise fulfillment through community voting and evidence submission.
            </p>
          </div>

          <div className="text-center p-6 bg-white rounded-lg shadow">
            <div className="mb-4">
              <img
                src="https://illustrations.popsy.co/white/data-analysis.svg"
                alt="Data-Driven Insights"
                className="w-24 h-24 mx-auto"
              />
            </div>
            <h3 className="text-xl font-semibold mb-3">Data-Driven Insights</h3>
            <p className="text-gray-600">
              Analyze fulfillment rates, identify patterns, and hold leaders accountable with comprehensive analytics.
            </p>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12 rounded-lg">
          <h2 className="text-3xl font-bold mb-4">Join the Movement</h2>
          <p className="text-xl mb-8 opacity-90">
            Be part of the solution. Track promises, submit evidence, and vote on fulfillment.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/promises"
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Browse Promises
            </a>
            <a
              href="/register"
              className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              Get Started
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default HomePage;