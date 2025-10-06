import React, { useState, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { CourseCatalogPage } from './pages/CourseCatalogPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { LessonViewPage } from './pages/LessonViewPage';
import { DashboardPage } from './pages/DashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { LogoIcon, LogoutIcon } from './components/icons';
import { Modal, Button } from './components/common';
import { ThemeToggle } from './components/ThemeToggle';

const Header: React.FC = () => {
    const { user, logout } = useAuth();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [email, setEmail] = useState('');
    const [loginError, setLoginError] = useState('');
    const { login } = useAuth();
    const profileRef = useRef<HTMLDivElement>(null);
    
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoginError('');
        const success = await login(email);
        if (success) {
            setIsLoginModalOpen(false);
            setEmail('');
        } else {
            setLoginError('User not found. Try "alice@example.com" or "bob@example.com".');
        }
    };

    return (
        <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-40 border-b border-gray-200 dark:border-gray-700">
            <nav className="container mx-auto px-4 py-3 flex justify-between items-center">
                <Link to="/" className="flex items-center gap-2 text-2xl font-bold text-primary-600">
                    <LogoIcon className="w-8 h-8"/>
                    <span>LearnSphere</span>
                </Link>
                <div className="flex items-center gap-4">
                    <ThemeToggle />
                    {user ? (
                        <div className="relative" ref={profileRef}>
                            <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-2">
                                <img src={user.avatarUrl} alt={user.name} className="w-10 h-10 rounded-full border-2 border-primary-500" />
                            </button>
                            {isProfileOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5">
                                    <Link to="/dashboard" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">Dashboard</Link>
                                    <button onClick={logout} className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-red-400">
                                        <LogoutIcon className="w-4 h-4"/> Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Button onClick={() => setIsLoginModalOpen(true)}>Login</Button>
                    )}
                </div>
            </nav>
            <Modal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} title="Login to Your Account">
                <form onSubmit={handleLogin}>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                        Use a mock email to log in. Try: <br/>
                        <code className="bg-gray-100 dark:bg-gray-700 p-1 rounded">alice@example.com</code> (Student) or <br/>
                        <code className="bg-gray-100 dark:bg-gray-700 p-1 rounded">bob@example.com</code> (Instructor).
                    </p>
                    <input 
                        type="email" 
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        className="w-full p-2 border rounded-md mb-2 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 focus:ring-primary-500 focus:border-primary-500"
                        required
                    />
                    {loginError && <p className="text-red-500 text-sm mb-2">{loginError}</p>}
                    <Button type="submit" className="w-full">Login</Button>
                </form>
            </Modal>
        </header>
    );
};

const Footer: React.FC = () => (
    <footer className="bg-gray-800 text-white mt-auto">
        <div className="container mx-auto px-4 py-6 text-center">
            <p>&copy; {new Date().getFullYear()} LearnSphere. All rights reserved.</p>
        </div>
    </footer>
);

const AppContent: React.FC = () => {
    const location = useLocation();
    const isLessonView = location.pathname.startsWith('/learn');

    if (isLessonView) {
        return (
            <Routes>
                <Route path="/learn/:courseId/lesson/:lessonId" element={<LessonViewPage />} />
                 {/* Redirect to catalog if lesson route is incomplete */}
                <Route path="/learn/*" element={<CourseCatalogPage />} />
            </Routes>
        );
    }

    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow">
                <Routes>
                    <Route path="/" element={<CourseCatalogPage />} />
                    <Route path="/course/:courseId" element={<CourseDetailPage />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </main>
            <Footer />
        </div>
    );
};


function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <HashRouter>
          <AppContent />
        </HashRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
