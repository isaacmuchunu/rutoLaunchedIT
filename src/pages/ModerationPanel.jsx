import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const ModerationPanel = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="container mx-auto p-4">
        <h1 className="text-3xl font-bold mb-6">Content Moderation</h1>
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-gray-600">Review and moderate user submissions and reported content.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ModerationPanel;