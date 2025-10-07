import React from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PromiseModal from '../components/PromiseModal';

const EditPromisePage = () => {
  const { id } = useParams();

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="container mx-auto p-4 max-w-4xl">
        <h1 className="text-3xl font-bold mb-6">Edit Promise</h1>
        <div className="bg-white p-6 rounded-lg shadow">
          <PromiseModal
            promise={{ _id: id }}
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

export default EditPromisePage;