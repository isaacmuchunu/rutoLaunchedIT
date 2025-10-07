import React from 'react';
import ProjectCard from './ProjectCard';

const ProjectList = ({ projects, onProjectClick }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {projects.map(project => (
        <ProjectCard key={project._id} project={project} onClick={() => onProjectClick(project)} />
      ))}
    </div>
  );
};

export default ProjectList;