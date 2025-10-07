import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="container mx-auto p-4 max-w-4xl">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold mb-6 text-center">About Presidential Promise Tracker</h1>

          <div className="prose max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Our Mission</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Presidential Promise Tracker is dedicated to promoting transparency and accountability in government.
                We believe that citizens have a right to know whether their leaders are keeping their commitments,
                and we provide the tools to track, verify, and analyze presidential promises.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">How It Works</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium mb-2">1. Promise Collection</h3>
                  <p className="text-gray-600">We collect promises made by presidents through speeches, policy documents, and official announcements.</p>
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-2">2. Community Verification</h3>
                  <p className="text-gray-600">Our community of users helps verify the status of promises through voting and evidence submission.</p>
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-2">3. Fact-Checking</h3>
                  <p className="text-gray-600">We cross-reference promises with news sources, government reports, and official data.</p>
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-2">4. Data Analysis</h3>
                  <p className="text-gray-600">We provide comprehensive statistics and analysis of promise fulfillment rates and patterns.</p>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Methodology</h2>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Promises are categorized by policy area for better analysis</li>
                <li>Status tracking includes pending, in-progress, fulfilled, partially fulfilled, broken, and cancelled</li>
                <li>Community voting helps determine promise status with reputation-based weighting</li>
                <li>All data is sourced from verifiable public records and official statements</li>
                <li>Regular updates ensure information remains current and accurate</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Our Team</h2>
              <p className="text-gray-700">
                We are a group of concerned citizens, journalists, and technologists committed to government transparency.
                Our diverse backgrounds bring expertise in policy analysis, data science, and civic technology.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Contact Us</h2>
              <p className="text-gray-700">
                Have questions or want to contribute? Reach out to us at{' '}
                <a href="mailto:info@promise-tracker.org" className="text-blue-600 hover:text-blue-800">
                  info@promise-tracker.org
                </a>
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AboutPage;