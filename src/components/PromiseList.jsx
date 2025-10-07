import React from 'react';
import PromiseCard from './PromiseCard';

const PromiseList = ({ promises, onPromiseClick }) => {
  if (promises.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No promises found. Be the first to add one!
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {promises.map(promise => (
        <PromiseCard
          key={promise._id}
          promise={promise}
          onClick={() => onPromiseClick(promise)}
        />
      ))}
    </div>
  );
};

export default PromiseList;