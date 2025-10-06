
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { Course, Lesson, LessonProgress as LessonProgressType, Resource } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ProgressBar } from '../components/ProgressBar';
import { Button } from '../components/common';
import { CheckCircleIcon, CircleIcon, ChevronDownIcon, FileTextIcon, ArchiveBoxIcon, CodeBracketIcon, DownloadIcon, LinkIcon, InformationCircleIcon } from '../components/icons';

const CurriculumSidebar: React.FC<{
  course: Course;
  currentLessonId: string;
  lessonProgress: LessonProgressType[];
}> = ({ course, currentLessonId, lessonProgress }) => {

  const progressMap = useMemo(() => 
    new Map(lessonProgress.map(p => [p.lessonId, p.isCompleted])), 
    [lessonProgress]
  );
  
  const [openModules, setOpenModules] = useState<Set<string>>(() => {
      const currentModule = course.modules.find(m => m.lessons.some(l => l.id === currentLessonId));
      return new Set(currentModule ? [currentModule.id] : []);
  });

  const toggleModule = (moduleId: string) => {
    setOpenModules(prev => {
      const newSet = new Set(prev);
      if (newSet.has(moduleId)) {
        newSet.delete(moduleId);
      } else {
        newSet.add(moduleId);
      }
      return newSet;
    });
  };

  return (
    <div className="w-full lg:w-80 xl:w-96 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex-shrink-0 p-4 h-screen overflow-y-auto">
      <Link to={`/course/${course.id}`}>
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2 hover:text-primary-600">{course.title}</h2>
      </Link>
      
      {course.modules.map((module) => (
        <div key={module.id} className="mb-2">
          <button
            onClick={() => toggleModule(module.id)}
            className="w-full flex justify-between items-center p-3 text-left font-semibold bg-gray-100 dark:bg-gray-700/50 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200"
          >
            {module.title}
            <ChevronDownIcon className={`w-5 h-5 transition-transform ${openModules.has(module.id) ? 'rotate-180' : ''}`} />
          </button>
          {openModules.has(module.id) && (
            <ul className="mt-2 ml-2 space-y-1">
              {module.lessons.map(lesson => {
                const isCompleted = progressMap.get(lesson.id);
                const isActive = lesson.id === currentLessonId;
                return (
                  <li key={lesson.id}>
                    <Link
                      to={`/learn/${course.id}/lesson/${lesson.id}`}
                      className={`flex items-center p-2 rounded-md ${isActive ? 'bg-primary-100 text-primary-800 font-semibold' : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-300'}`}
                    >
                      {isCompleted ? <CheckCircleIcon className="w-5 h-5 mr-3 text-primary-500 flex-shrink-0" /> : <CircleIcon className="w-5 h-5 mr-3 text-gray-400 dark:text-gray-500 flex-shrink-0" />}
                      <span className="flex-1">{lesson.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
};

const ResourceIcon: React.FC<{ type: Resource['type'] }> = ({ type }) => {
    switch (type) {
        case 'pdf': return <FileTextIcon className="w-6 h-6 text-red-500 flex-shrink-0" />;
        case 'zip': return <ArchiveBoxIcon className="w-6 h-6 text-yellow-500 flex-shrink-0" />;
        case 'code': return <CodeBracketIcon className="w-6 h-6 text-blue-500 flex-shrink-0" />;
        default: return <FileTextIcon className="w-6 h-6 text-gray-500 flex-shrink-0" />;
    }
};

type Tab = 'resources' | 'links' | 'glossary';

const LessonResourcesTabs: React.FC<{ lesson: Lesson }> = ({ lesson }) => {
    const tabs: { id: Tab; label: string; hasContent: boolean, icon: React.ReactNode }[] = [
        { id: 'resources', label: 'Resources', hasContent: !!lesson.resources?.length, icon: <DownloadIcon className="w-5 h-5 mr-2"/> },
        { id: 'links', label: 'Useful Links', hasContent: !!lesson.links?.length, icon: <LinkIcon className="w-5 h-5 mr-2"/> },
        { id: 'glossary', label: 'Glossary', hasContent: !!lesson.glossary?.length, icon: <InformationCircleIcon className="w-5 h-5 mr-2"/> },
    ];

    const availableTabs = useMemo(() => tabs.filter(t => t.hasContent), [lesson]);
    const [activeTab, setActiveTab] = useState<Tab>(availableTabs[0]?.id || 'resources');

    useEffect(() => {
        const availableTabIds = availableTabs.map(t => t.id);
        if (availableTabs.length > 0 && !availableTabIds.includes(activeTab)) {
            setActiveTab(availableTabs[0].id);
        }
    }, [availableTabs, activeTab]);
    
    if (availableTabs.length === 0) {
        return null;
    }

    return (
        <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-6">
            <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                    {availableTabs.map(tab => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors
                            ${activeTab === tab.id
                                ? 'border-primary-500 text-primary-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-600'
                            }`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>
            <div className="py-6">
                {activeTab === 'resources' && (
                    <ul className="space-y-3">
                        {lesson.resources?.map((resource, index) => (
                            <li key={index} className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-800/50 rounded-md">
                                <div className="flex items-center">
                                    <ResourceIcon type={resource.type} />
                                    <span className="ml-3 font-medium text-gray-700 dark:text-gray-200">{resource.name}</span>
                                    <span className="ml-3 text-sm text-gray-500 dark:text-gray-400">({resource.size})</span>
                                </div>
                                <Button as="a" href={resource.url} download variant="secondary" size="sm">
                                    Download
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
                 {activeTab === 'links' && (
                    <ul className="space-y-4">
                        {lesson.links?.map((link, index) => (
                           <li key={index} className="p-3 border border-gray-200 dark:border-gray-700 rounded-md">
                               <a href={link.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary-600 hover:underline">{link.title}</a>
                               <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{link.description}</p>
                           </li>
                        ))}
                    </ul>
                )}
                 {activeTab === 'glossary' && (
                    <dl className="space-y-4">
                        {lesson.glossary?.map((item, index) => (
                            <div key={index} className="p-3 bg-gray-100 dark:bg-gray-800/50 rounded-md">
                                <dt className="font-semibold text-gray-800 dark:text-gray-100">{item.term}</dt>
                                <dd className="mt-1 text-gray-600 dark:text-gray-300">{item.definition}</dd>
                            </div>
                        ))}
                    </dl>
                )}
            </div>
        </div>
    );
};


export const LessonViewPage: React.FC = () => {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [course, setCourse] = useState<Course | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [lessonProgress, setLessonProgress] = useState<LessonProgressType[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLessonData = useCallback(async () => {
    if (!courseId || !user) return;
    setLoading(true);
    try {
      const courseData = await api.getCourseById(courseId);
      const progressData = await api.getLessonProgress(user.id, courseId);
      
      if (courseData) {
        setCourse(courseData);
        setLessonProgress(progressData);
        
        const foundLesson = courseData.modules.flatMap(m => m.lessons).find(l => l.id === lessonId);
        setCurrentLesson(foundLesson || null);
      }
    } catch (error) {
      console.error("Failed to fetch lesson data:", error);
    } finally {
      setLoading(false);
    }
  }, [courseId, lessonId, user]);
  
  useEffect(() => {
    fetchLessonData();
  }, [fetchLessonData, location.key]); // Rerun on navigation

  const { progressPercentage, previousLesson, nextLesson, isCompleted } = useMemo(() => {
    if (!course || !currentLesson) return { progressPercentage: 0, previousLesson: null, nextLesson: null, isCompleted: false };

    const allLessons = course.modules.flatMap(m => m.lessons);
    const completedCount = lessonProgress.filter(p => p.isCompleted).length;
    const percentage = allLessons.length > 0 ? (completedCount / allLessons.length) * 100 : 0;

    const currentLessonIndex = allLessons.findIndex(l => l.id === currentLesson.id);
    const prev = currentLessonIndex > 0 ? allLessons[currentLessonIndex - 1] : null;
    const next = currentLessonIndex > -1 && currentLessonIndex < allLessons.length - 1 ? allLessons[currentLessonIndex + 1] : null;

    const completed = !!lessonProgress.find(p => p.lessonId === currentLesson.id && p.isCompleted);
    
    return { progressPercentage: percentage, previousLesson: prev, nextLesson: next, isCompleted: completed };
  }, [course, currentLesson, lessonProgress]);

  const handleToggleComplete = async () => {
    if (!user || !currentLesson) return;
    
    // Optimistic UI update
    const originalProgress = lessonProgress;
    const newProgressState = lessonProgress.find(p => p.lessonId === currentLesson.id)
      ? lessonProgress.map(p => p.lessonId === currentLesson.id ? { ...p, isCompleted: !p.isCompleted } : p)
      : [...lessonProgress, { userId: user.id, lessonId: currentLesson.id, isCompleted: true }];

    setLessonProgress(newProgressState);

    try {
        const updatedProgress = await api.toggleLessonCompleted(user.id, currentLesson.id);
        // Sync with server state
        setLessonProgress(updatedProgress);
    } catch (error) {
        // Revert on error
        console.error("Failed to update lesson progress", error);
        setLessonProgress(originalProgress);
        alert("Could not update progress. Please try again.");
    }
  };
  
  const handlePreviousLesson = () => {
    if (previousLesson && course) {
      navigate(`/learn/${course.id}/lesson/${previousLesson.id}`);
    }
  };

  const handleNextLesson = () => {
    if (nextLesson && course) {
      navigate(`/learn/${course.id}/lesson/${nextLesson.id}`);
    }
  };
  
  if (loading) return <div className="flex h-screen items-center justify-center">Loading lesson...</div>;
  if (!course || !currentLesson) return <div className="flex h-screen items-center justify-center">Lesson not found.</div>;

  return (
    <div className="flex flex-col lg:flex-row h-screen">
      <CurriculumSidebar course={course} currentLessonId={currentLesson.id} lessonProgress={lessonProgress} />
      <main className="flex-1 flex flex-col overflow-hidden bg-gray-50 dark:bg-gray-900">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <ProgressBar progress={progressPercentage} />
        </div>
        <div className="flex-1 p-6 md:p-8 overflow-y-auto">
          <nav aria-label="Breadcrumb" className="text-sm text-gray-500 dark:text-gray-400 mb-4 flex items-center flex-wrap">
            <Link to="/" className="hover:text-primary-600 hover:underline">Home</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <Link to={`/course/${course.id}`} className="hover:text-primary-600 hover:underline truncate max-w-[200px] sm:max-w-xs">{course.title}</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <span className="font-semibold text-gray-700 dark:text-gray-200 truncate max-w-[200px] sm:max-w-xs" aria-current="page">{currentLesson.title}</span>
          </nav>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-6">{currentLesson.title}</h1>
          <div className="prose lg:prose-xl max-w-none prose-gray dark:prose-invert">
            {currentLesson.videoUrl ? (
                 <div className="aspect-video bg-gray-800 rounded-lg mb-6 flex items-center justify-center">
                    <p className="text-white">Video Player Placeholder for {currentLesson.videoUrl}</p>
                 </div>
            ) : null}
            <p>{currentLesson.contentText}</p>
          </div>
          <LessonResourcesTabs lesson={currentLesson} />
        </div>
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex justify-between items-center">
            <Button onClick={handlePreviousLesson} disabled={!previousLesson} variant="secondary">
                Previous Lesson
            </Button>
            <Button variant={isCompleted ? 'secondary' : 'primary'} onClick={handleToggleComplete}>
                {isCompleted ? 'Mark as Incomplete' : 'Mark as Complete'}
            </Button>
            <Button onClick={handleNextLesson} disabled={!nextLesson}>
                Next Lesson
            </Button>
        </div>
      </main>
    </div>
  );
};