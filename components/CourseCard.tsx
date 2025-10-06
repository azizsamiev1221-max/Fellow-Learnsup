import React from 'react';
import { Link } from 'react-router-dom';
import { Course } from '../types';
import { BookOpenIcon } from './icons';

interface CourseCardProps {
  course: Course;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  const totalLessons = course.modules.reduce((acc, module) => acc + module.lessons.length, 0);

  return (
    <Link to={`/course/${course.id}`} className="block group">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transform hover:-translate-y-1 transition-all duration-300 h-full flex flex-col border border-gray-200 dark:border-gray-700">
        <img className="h-48 w-full object-cover" src={course.coverImageUrl} alt={course.title} />
        <div className="p-4 flex-grow flex flex-col">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-primary-700 bg-primary-100 px-2 py-1 rounded-full">{course.category}</span>
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                course.difficulty === 'Beginner' ? 'bg-green-100 text-green-800' :
                course.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
            }`}>
                {course.difficulty}
            </span>
          </div>
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mt-2 group-hover:text-primary-600 transition-colors duration-200">
            {course.title}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 flex-grow">{course.description.substring(0, 100)}...</p>
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mt-4">
            <BookOpenIcon className="w-4 h-4 mr-2" />
            <span>{totalLessons} Lessons</span>
          </div>
        </div>
        <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">by {course.authorName}</p>
            <span className="text-lg font-bold text-primary-600">
                {course.price === 0 ? 'Free' : `$${course.price}`}
            </span>
        </div>
      </div>
    </Link>
  );
};
