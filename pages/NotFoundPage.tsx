import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <h1 className="text-6xl font-bold text-primary-600">404</h1>
      <h2 className="text-3xl font-semibold text-gray-800 dark:text-gray-100 mt-4">Page Not Found</h2>
      <p className="text-gray-600 dark:text-gray-300 mt-2">Sorry, the page you are looking for does not exist.</p>
      <Button as={Link} to="/" className="mt-8">
        Go Back Home
      </Button>
    </div>
  );
};
