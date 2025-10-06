
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole, Course } from '../types';
import { api } from '../services/api';
import { Link } from 'react-router-dom';
import { Button } from '../components/common';
import { ChartBarIcon } from '../components/icons';

const WeeklyProgressChart: React.FC<{ data: number[] }> = ({ data }) => {
    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const maxVal = Math.max(...data, 1); // Avoid division by zero
    const totalMinutes = data.reduce((sum, val) => sum + val, 0);

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700 h-full">
            <div className="flex items-center mb-4">
                <ChartBarIcon className="w-6 h-6 mr-3 text-primary-500" />
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">My Weekly Progress</h3>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Total time spent this week: <span className="font-bold text-gray-700 dark:text-gray-200">{totalMinutes} minutes</span>.</p>
            <div className="flex justify-between items-end h-32">
                {data.map((value, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center justify-end px-1">
                        <div 
                            className="w-full bg-primary-200 dark:bg-primary-800 rounded-t-sm hover:bg-primary-400 dark:hover:bg-primary-600 transition-all"
                            style={{ height: `${(value / maxVal) * 100}%` }}
                            title={`${value} minutes`}
                        ></div>
                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-1">{days[index]}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};


const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  const [weeklyProgress, setWeeklyProgress] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user) return;
      try {
        setLoading(true);
        const [enrollments, allCourses, progressData] = await Promise.all([
            api.getUserEnrollments(user.id),
            api.getCourses(),
            api.getWeeklyProgress(user.id)
        ]);

        const courses = allCourses.filter(course => enrollments.some(e => e.courseId === course.id));
        setEnrolledCourses(courses);
        setWeeklyProgress(progressData);

      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [user]);

  if (loading) return <div>Loading your dashboard...</div>;

  const lastCourse = enrolledCourses.length > 0 ? enrolledCourses[0] : null;
  const otherCourses = enrolledCourses.slice(1);

  return (
    <div>
      {enrolledCourses.length > 0 && lastCourse ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
                <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-100">Continue Learning</h2>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row gap-6">
                    <img src={lastCourse.coverImageUrl} alt={lastCourse.title} className="rounded-md aspect-video md:w-1/3 object-cover"/>
                    <div className="flex flex-col">
                        <h3 className="font-bold text-2xl text-gray-800 dark:text-gray-100">{lastCourse.title}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">by {lastCourse.authorName}</p>
                        <p className="text-gray-600 dark:text-gray-300 flex-grow mb-4">{lastCourse.description}</p>
                        <Button as={Link} to={`/learn/${lastCourse.id}/lesson/${lastCourse.modules[0]?.lessons[0]?.id}`} className="w-full md:w-auto text-center mt-auto">
                            Resume Learning
                        </Button>
                    </div>
                </div>
                
                {otherCourses.length > 0 && (
                    <div className="mt-10">
                        <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-100">My Other Courses</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {otherCourses.map(course => (
                                <div key={course.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border border-gray-200 dark:border-gray-700">
                                    <img src={course.coverImageUrl} alt={course.title} className="rounded-md mb-4 aspect-video object-cover"/>
                                    <h3 className="font-bold text-lg text-gray-800 dark:text-gray-100">{course.title}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">by {course.authorName}</p>
                                    <Button as={Link} to={`/learn/${course.id}/lesson/${course.modules[0]?.lessons[0]?.id}`} className="w-full text-center" variant="secondary">
                                        Go to Course
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <div className="lg:col-span-1">
                 <WeeklyProgressChart data={weeklyProgress} />
            </div>
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-100 dark:bg-gray-800/50 rounded-lg">
            <h2 className="text-2xl font-semibold text-gray-700 dark:text-gray-300">Start Your Learning Journey!</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2 mb-6">You are not enrolled in any courses yet.</p>
            <Button as={Link} to="/">Explore Courses</Button>
        </div>
      )}
    </div>
  );
};

const InstructorDashboard: React.FC = () => {
    const { user } = useAuth();
    const [myCourses, setMyCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMyCourses = async () => {
            if (!user) return;
            try {
                const allCourses = await api.getCourses();
                setMyCourses(allCourses.filter(c => c.authorId === user.id));
            } catch (error) {
                console.error("Failed to fetch instructor courses", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMyCourses();
    }, [user]);

    if(loading) return <div>Loading your courses...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">My Courses</h2>
                <Button>Create New Course</Button>
            </div>
             {myCourses.length > 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden border border-gray-200 dark:border-gray-700">
                    <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                        {myCourses.map(course => (
                           <li key={course.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50">
                               <div className="flex items-center">
                                   <img src={course.coverImageUrl} alt={course.title} className="w-24 h-16 object-cover rounded-md mr-4"/>
                                   <div>
                                       <h3 className="font-bold text-lg text-gray-800 dark:text-gray-100">{course.title}</h3>
                                       <p className="text-sm text-gray-500 dark:text-gray-400">{course.price === 0 ? 'Free' : `$${course.price}`}</p>
                                   </div>
                               </div>
                               <div>
                                   <Button variant="secondary" size="sm">Edit</Button>
                               </div>
                           </li>
                        ))}
                    </ul>
                </div>
            ) : (
                <p className="text-gray-600 dark:text-gray-300">You haven't created any courses yet.</p>
            )}
        </div>
    );
}

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return <div>Please log in to see your dashboard.</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-100">Welcome back, {user.name}!</h1>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
              <img src={user.avatarUrl} alt={user.name} className="w-24 h-24 rounded-full mx-auto mb-4"/>
              <h2 className="text-xl font-bold text-center text-gray-800 dark:text-gray-100">{user.name}</h2>
              <p className="text-gray-500 dark:text-gray-400 text-center text-sm mb-4">{user.email}</p>
              <p className="text-center font-semibold text-primary-700 bg-primary-100 py-1 rounded-full">{user.role}</p>
          </div>
        </aside>
        <main className="lg:col-span-3">
          {user.role === UserRole.STUDENT && <StudentDashboard />}
          {user.role === UserRole.INSTRUCTOR && <InstructorDashboard />}
        </main>
      </div>
    </div>
  );
};
