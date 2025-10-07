import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const MySubmissionsPage = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="container mx-auto p-4">
        <h1 className="text-3xl font-bold mb-6">My Submissions</h1>
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-gray-600">Your submitted promises and updates will appear here.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default MySubmissionsPage;