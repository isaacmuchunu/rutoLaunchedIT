import React from 'react';

const Hero = () => {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white py-20">
      <div className="container mx-auto text-center px-4">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Presidential Promise Tracker
        </h1>
        <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
          Hold leaders accountable. Track presidential promises, verify fulfillment,
          and determine where commitments have been kept or broken.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="#promises"
            className="bg-white text-blue-600 py-3 px-8 rounded-full font-bold hover:bg-blue-50 transition duration-300 shadow-lg"
          >
            View Promises
          </a>
          <button className="border-2 border-white text-white py-3 px-8 rounded-full font-bold hover:bg-white hover:text-blue-600 transition duration-300">
            Add Promise
          </button>
        </div>
        <div className="mt-8 text-sm opacity-90">
          <p>Community-driven verification • Transparent tracking • Accountability matters</p>
        </div>
      </div>
    </div>
  );
};

export default Hero;