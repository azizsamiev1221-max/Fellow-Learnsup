
import { Course, User, UserRole, Enrollment, LessonProgress } from '../types';

// MOCK DATABASE
const USERS: User[] = [
  { id: 'u1', name: 'Alice Student', email: 'alice@example.com', role: UserRole.STUDENT, avatarUrl: 'https://picsum.photos/seed/u1/100/100' },
  { id: 'u2', name: 'Bob Instructor', email: 'bob@example.com', role: UserRole.INSTRUCTOR, avatarUrl: 'https://picsum.photos/seed/u2/100/100' },
];

const COURSES: Course[] = [
  {
    id: 'c1',
    title: 'React for Beginners',
    description: 'A comprehensive guide to learning React from scratch. We will cover components, props, state, hooks, and more.',
    coverImageUrl: 'https://picsum.photos/seed/c1/600/400',
    price: 49.99,
    authorId: 'u2',
    authorName: 'Bob Instructor',
    category: 'Web Development',
    difficulty: 'Beginner',
    modules: [
      { id: 'm1', title: 'Introduction to React', lessons: [
        { 
          id: 'l1', 
          title: 'What is React?', 
          contentText: 'React is a JavaScript library for building user interfaces. It lets you compose complex UIs from small and isolated pieces of code called “components”. React has a few different kinds of components, but we’ll start with React.Component subclasses...',
          resources: [
            { name: 'Lesson 1 Slides', url: '#', size: '2.5MB', type: 'pdf' },
            { name: 'Starter Code', url: '#', size: '500KB', type: 'zip' },
          ],
          links: [
              { title: 'Official React Docs', url: 'https://react.dev', description: 'The official documentation for React, the ultimate source of truth.' }
          ],
          glossary: [
              { term: 'Component', definition: 'A reusable piece of UI. Components are the core building block of a React application.'},
              { term: 'JSX', definition: 'A syntax extension for JavaScript that looks similar to XML or HTML. It is used with React to describe what the UI should look like.'}
          ]
        },
        { id: 'l2', title: 'Setting up your environment', contentText: 'To get started, you will need Node.js and npm. We recommend using Create React App to create a new project...'},
      ]},
      { id: 'm2', title: 'Core Concepts', lessons: [
        { id: 'l3', title: 'Components and Props', 
          contentText: 'Components let you split the UI into independent, reusable pieces... Props (short for "properties") are read-only inputs to components.',
          glossary: [
            { term: 'Props', definition: 'Short for properties, props are read-only arguments passed to React components to configure them.'},
          ]
        },
        { id: 'l4', title: 'State and Lifecycle', contentText: 'State is similar to props, but it is private and fully controlled by the component...'},
      ]},
    ]
  },
   {
    id: 'c2',
    title: 'Advanced Tailwind CSS',
    description: 'Master Tailwind CSS with advanced techniques like custom plugins, theming, and performance optimization.',
    coverImageUrl: 'https://picsum.photos/seed/c2/600/400',
    price: 79.99,
    authorId: 'u2',
    authorName: 'Bob Instructor',
    category: 'Web Development',
    difficulty: 'Advanced',
    modules: [
      { id: 'm3', title: 'Deep Dive into Configuration', lessons: [
        { id: 'l5', title: 'Customizing your theme', 
          contentText: 'The theme object is where you define your project’s color palette, type scale, fonts, breakpoints...',
          resources: [
              { name: 'Example tailwind.config.js', url: '#', size: '2KB', type: 'code' }
          ]
        },
        { id: 'l6', title: 'Extending Tailwind', contentText: 'You can register your own static utilities, component classes, and more...'},
      ]},
    ]
  },
  {
    id: 'c3',
    title: 'Introduction to UI/UX Design',
    description: 'Learn the fundamentals of user interface and user experience design to create beautiful and intuitive products.',
    coverImageUrl: 'https://picsum.photos/seed/c3/600/400',
    price: 0,
    authorId: 'u2',
    authorName: 'Bob Instructor',
    category: 'Design',
    difficulty: 'Beginner',
    modules: [
      { id: 'm4', title: 'The Basics of UX', lessons: [
        { id: 'l7', title: 'User Research', contentText: 'Understanding user behaviors, needs, and motivations...'},
        { id: 'l8', title: 'Personas and User Flows', contentText: 'Creating fictional characters to represent your user types...'},
      ]},
    ]
  }
];

let ENROLLMENTS: Enrollment[] = [{ userId: 'u1', courseId: 'c1' }, { userId: 'u1', courseId: 'c3' }];
let LESSON_PROGRESS: LessonProgress[] = [{ userId: 'u1', lessonId: 'l7', isCompleted: true }];

// API SIMULATION
const simulateDelay = <T,>(data: T): Promise<T> => 
  new Promise(resolve => setTimeout(() => resolve(data), 500));

export const api = {
  getCourses: () => simulateDelay(COURSES),
  getCourseById: (id: string) => simulateDelay(COURSES.find(c => c.id === id)),
  
  login: (email: string): Promise<User | undefined> => {
    const user = USERS.find(u => u.email === email);
    return simulateDelay(user);
  },

  getUserEnrollments: (userId: string) => simulateDelay(ENROLLMENTS.filter(e => e.userId === userId)),
  
  isEnrolled: (userId: string, courseId: string) => simulateDelay(ENROLLMENTS.some(e => e.userId === userId && e.courseId === courseId)),

  enrollInCourse: (userId: string, courseId: string) => {
    if (!ENROLLMENTS.some(e => e.userId === userId && e.courseId === courseId)) {
      ENROLLMENTS.push({ userId, courseId });
    }
    return simulateDelay(true);
  },

  getLessonProgress: (userId: string, courseId: string) => {
    const course = COURSES.find(c => c.id === courseId);
    if (!course) return simulateDelay([]);
    const lessonIds = course.modules.flatMap(m => m.lessons.map(l => l.id));
    const progress = LESSON_PROGRESS.filter(p => p.userId === userId && lessonIds.includes(p.lessonId));
    return simulateDelay(progress);
  },
  
  toggleLessonCompleted: (userId: string, lessonId: string): Promise<LessonProgress[]> => {
    const progressIndex = LESSON_PROGRESS.findIndex(p => p.userId === userId && p.lessonId === lessonId);
    if (progressIndex > -1) {
      LESSON_PROGRESS[progressIndex].isCompleted = !LESSON_PROGRESS[progressIndex].isCompleted;
    } else {
      LESSON_PROGRESS.push({ userId, lessonId, isCompleted: true });
    }
    const course = COURSES.find(c => c.modules.some(m => m.lessons.some(l => l.id === lessonId)));
    return api.getLessonProgress(userId, course!.id);
  },

  getWeeklyProgress: (userId: string): Promise<number[]> => {
    // Simulate minutes studied for the last 7 days
    const data = [15, 30, 20, 45, 10, 0, 55]; 
    return simulateDelay(data);
  },
};
