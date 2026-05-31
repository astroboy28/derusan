import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './i18n';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import BlogListPage from './pages/blog/BlogListPage';
import BlogPostPage from './pages/blog/BlogPostPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPostsPage from './pages/admin/AdminPostsPage';
import AdminPostEditor from './pages/admin/AdminPostEditor';
import AdminMessagesPage from './pages/admin/AdminMessagesPage';
import AdminSubscribersPage from './pages/admin/AdminSubscribersPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminServicesPage from './pages/admin/AdminServicesPage';

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>
    <Navbar />
    {children}
    <Footer />
  </>
);

const App: React.FC = () => {
  return (
    <Router>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#fff',
            color: '#0f172a',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
            fontSize: '14px',
            fontFamily: 'DM Sans, sans-serif',
          },
          success: { iconTheme: { primary: '#0ea5e9', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />

      <Routes>
        {/* Public routes with Navbar+Footer */}
        <Route path="/" element={<MainLayout><HomePage /></MainLayout>} />
        <Route path="/blog" element={<MainLayout><BlogListPage /></MainLayout>} />
        <Route path="/blog/:slug" element={<MainLayout><BlogPostPage /></MainLayout>} />

        {/* Auth routes (no nav/footer) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Admin routes (AdminLayout handles auth check) */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/posts" element={<AdminPostsPage />} />
        <Route path="/admin/posts/new" element={<AdminPostEditor />} />
        <Route path="/admin/posts/edit/:id" element={<AdminPostEditor />} />
        <Route path="/admin/messages" element={<AdminMessagesPage />} />
        <Route path="/admin/subscribers" element={<AdminSubscribersPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/services" element={<AdminServicesPage />} />

        {/* 404 */}
        <Route path="*" element={
          <MainLayout>
            <div className="min-h-screen flex flex-col items-center justify-center pt-20">
              <div className="text-8xl font-display font-bold gradient-text mb-4">404</div>
              <h1 className="text-2xl font-bold text-slate-900 mb-2">Page Not Found</h1>
              <p className="text-slate-500 mb-6">The page you're looking for doesn't exist.</p>
              <a href="/" className="btn-primary rounded-xl">Back to Home</a>
            </div>
          </MainLayout>
        } />
      </Routes>
    </Router>
  );
};

export default App;
