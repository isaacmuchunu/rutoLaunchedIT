import React from 'react';

const ProjectCard = ({ project, onClick }) => {
  return (
    <div 
      className="bg-white rounded-lg shadow-md p-4 cursor-pointer hover:shadow-lg transition duration-300"
      onClick={onClick}
    >
      <h3 className="text-xl font-semibold mb-2">{project.name}</h3>
      <p className="text-gray-600 mb-2">Location: {project.location}</p>
      <p className="text-gray-600 mb-2">Amount Allocated: ${project.amountAllocated.toLocaleString()}</p>
      <p className="text-gray-600">
        Launch Dates: {project.launchDates.map(date => new Date(date).toLocaleDateString()).join(', ')}
      </p>
      {project.images && project.images.length > 0 && (
        <img 
          src={project.images[0]} 
          alt={project.name} 
          className="w-full h-40 object-cover mt-2 rounded"
        />
      )}
    </div>
  );
};

export default ProjectCard;