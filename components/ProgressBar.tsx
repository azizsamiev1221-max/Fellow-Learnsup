
import React from 'react';

interface ProgressBarProps {
  progress: number; // A value between 0 and 100
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ progress }) => {
  const cappedProgress = Math.max(0, Math.min(100, progress));

  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-base font-medium text-primary-700">Progress</span>
        <span className="text-sm font-medium text-primary-700">{Math.round(cappedProgress)}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className="bg-primary-600 h-2.5 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${cappedProgress}%` }}
        ></div>
      </div>
    </div>
  );
};
