import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PromiseModal from '../components/PromiseModal';

const SubmitPromisePage = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="container mx-auto p-4 max-w-4xl">
        <h1 className="text-3xl font-bold mb-6">Submit New Promise</h1>
        <div className="bg-white p-6 rounded-lg shadow">
          <PromiseModal
            onClose={() => window.history.back()}
            onSave={() => {
              window.history.back();
            }}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SubmitPromisePage;