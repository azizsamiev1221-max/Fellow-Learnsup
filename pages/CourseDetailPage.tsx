import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Course, UserRole } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common';
import { BookOpenIcon, ChevronDownIcon, PlayCircleIcon } from '../components/icons';

const ModuleAccordion: React.FC<{ module: Course['modules'][0], courseId: string }> = ({ module, courseId }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border rounded-md mb-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
      <button
        className="w-full flex justify-between items-center p-4 text-left"
        onClick={() => setIsOpen(!isOpen)}
      >
        <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200">{module.title}</h3>
        <ChevronDownIcon className={`w-6 h-6 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <ul className="space-y-3">
            {module.lessons.map(lesson => (
              <li key={lesson.id} className="flex items-center text-gray-600 dark:text-gray-300">
                <PlayCircleIcon className="w-5 h-5 mr-3 text-primary-500 flex-shrink-0" />
                <Link to={`/learn/${courseId}/lesson/${lesson.id}`} className="hover:text-primary-600">{lesson.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};


export const CourseDetailPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrollLoading, setEnrollLoading] = useState(false);

  const checkEnrollment = useCallback(async () => {
    if (user && courseId) {
      const enrolled = await api.isEnrolled(user.id, courseId);
      setIsEnrolled(enrolled);
    }
  }, [user, courseId]);

  useEffect(() => {
    const fetchCourse = async () => {
      if (!courseId) return;
      setLoading(true);
      try {
        const data = await api.getCourseById(courseId);
        if (data) {
          setCourse(data);
        }
      } catch (error) {
        console.error("Failed to fetch course:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [courseId]);

  useEffect(() => {
    checkEnrollment();
  }, [checkEnrollment]);

  const handleEnroll = async () => {
    if (!user || !courseId) return;
    setEnrollLoading(true);
    await api.enrollInCourse(user.id, courseId);
    setIsEnrolled(true);
    setEnrollLoading(false);
  };

  if (loading) {
    return <div className="text-center p-12">Loading course details...</div>;
  }

  if (!course) {
    return <div className="text-center p-12">Course not found.</div>;
  }

  const totalLessons = course.modules.reduce((acc, module) => acc + module.lessons.length, 0);

  return (
    <div>
      <header className="bg-gray-800 dark:bg-gray-900 text-white">
        <div className="container mx-auto px-4 py-12 md:py-20 flex flex-col md:flex-row items-start gap-8">
            <div className="flex-1">
                <p className="text-primary-400 font-semibold">{course.category}</p>
                <h1 className="text-4xl md:text-5xl font-bold mt-2">{course.title}</h1>
                <p className="text-lg text-gray-300 mt-4">{course.description}</p>
                <div className="mt-6 flex items-center gap-4 text-sm">
                    <span>by {course.authorName}</span>
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full"></span>
                    <span className="font-bold">{course.difficulty}</span>
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full"></span>
                    <div className="flex items-center"><BookOpenIcon className="w-4 h-4 mr-1.5"/> {totalLessons} Lessons</div>
                </div>
            </div>
            <div className="w-full md:w-80 lg:w-96 bg-white text-gray-800 dark:bg-gray-800 dark:text-gray-100 rounded-lg shadow-lg p-6 flex-shrink-0">
                <h2 className="text-3xl font-bold text-center">
                    {course.price === 0 ? 'Free' : `$${course.price}`}
                </h2>
                {user ? (
                    isEnrolled ? (
                        <Button as={Link} to={`/learn/${course.id}/lesson/${course.modules[0]?.lessons[0]?.id}`} className="w-full mt-4 text-center">
                            Go to Course
                        </Button>
                    ) : (
                        <Button onClick={handleEnroll} disabled={enrollLoading} className="w-full mt-4">
                            {enrollLoading ? 'Enrolling...' : (course.price === 0 ? 'Enroll for Free' : 'Buy Now')}
                        </Button>
                    )
                ) : (
                    <p className="text-center mt-4 text-sm text-gray-600 dark:text-gray-300">Please log in to enroll.</p>
                )}
                 {user?.id === course.authorId && user?.role === UserRole.INSTRUCTOR && (
                    <Button as={Link} to="/dashboard" variant="secondary" className="w-full mt-2 text-center">
                        Edit Course
                    </Button>
                )}
            </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold mb-6 text-gray-800 dark:text-gray-100">Course Content</h2>
        <div>
          {course.modules.map((module) => (
            <ModuleAccordion key={module.id} module={module} courseId={course.id}/>
          ))}
        </div>
      </main>
    </div>
  );
};
