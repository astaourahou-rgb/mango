import React from 'react';
import './ProgressTracker.css';

const ProgressTracker = ({ current, total, onDotClick, completedExercises }) => {
  const progressPercentage = (current / total) * 100;
  const completionPercentage = completedExercises ? (completedExercises / total) * 100 : 0;

  return (
    <div className="progress-tracker">
      <div className="progress-header">
        <span className="progress-text">
          Progression: {current}/{total}
        </span>
        <span className="progress-percentage">
          {Math.round(progressPercentage)}%
        </span>
      </div>
      
      <div className="progress-bars">
        <div className="current-progress">
          <div 
            className="current-progress-fill"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        
        <div className="completion-progress">
          <div 
            className="completion-progress-fill"
            style={{ width: `${completionPercentage}%` }}
          />
          <span className="completion-label">
            Complété: {Math.round(completionPercentage)}%
          </span>
        </div>
      </div>
      
      <div className="progress-dots">
        {Array.from({ length: total }, (_, i) => i + 1).map((num) => (
          <button
            key={num}
            className={`progress-dot ${
              num === current ? 'current' : 
              num < current ? 'completed' : 'pending'
            }`}
            onClick={() => onDotClick && onDotClick(num - 1)}
            aria-label={`Aller à l'exercice ${num}`}
          >
            {num}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProgressTracker;