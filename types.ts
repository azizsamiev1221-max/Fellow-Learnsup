
export enum UserRole {
  STUDENT = 'student',
  INSTRUCTOR = 'instructor',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface Resource {
  name: string;
  url: string; // download link
  size: string;
  type: 'pdf' | 'zip' | 'code';
}

export interface Link {
  title: string;
  url: string;
  description: string;
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface Lesson {
  id: string;
  title: string;
  contentText: string;
  videoUrl?: string; // Placeholder for future video implementation
  resources?: Resource[];
  links?: Link[];
  glossary?: GlossaryTerm[];
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  coverImageUrl: string;
  price: number; // 0 for free
  authorId: string;
  authorName: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  modules: Module[];
}

export interface Enrollment {
  userId: string;
  courseId: string;
}

export interface LessonProgress {
  userId: string;
  lessonId: string;
  isCompleted: boolean;
}