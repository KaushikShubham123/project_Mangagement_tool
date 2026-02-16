import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getMeThunk } from './store/slices/authSlice';
import { tokenStorage } from './utils/tokenStorage';

import ProtectedRoute from './components/layout/ProtectedRoute';
import ToastContainer from './components/ui/Toast';
import { FullPageSpinner } from './components/ui/Spinner';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ProjectsDashboard from './pages/projects/ProjectsDashboard';
import ProjectDetail from './pages/projects/ProjectDetail';
import BoardView from './pages/boards/BoardView';

const App = () => {
  const dispatch = useDispatch();
  const { isInitializing } = useSelector((s) => s.auth);

  // Attempt to rehydrate session on app load
  useEffect(() => {
    const token = tokenStorage.getAccessToken();
    if (token) {
      dispatch(getMeThunk());
    } else {
      // No token — mark initialization done immediately by dispatching the rejected action
      dispatch({ type: 'auth/getMe/rejected', payload: null });
    }
  }, [dispatch]);

  if (isInitializing) return <FullPageSpinner />;

  return (
    <>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected routes */}
        <Route
          path="/projects"
          element={<ProtectedRoute><ProjectsDashboard /></ProtectedRoute>}
        />
        <Route
          path="/projects/:projectId"
          element={<ProtectedRoute><ProjectDetail /></ProtectedRoute>}
        />
        <Route
          path="/projects/:projectId/boards/:boardId"
          element={<ProtectedRoute><BoardView /></ProtectedRoute>}
        />

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/projects" replace />} />
        <Route path="*" element={
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-6xl font-bold text-gray-200 mb-4">404</h1>
              <p className="text-gray-500 mb-6">Page not found</p>
              <a href="/projects" className="btn-primary">Back to Projects</a>
            </div>
          </div>
        } />
      </Routes>

      <ToastContainer />
    </>
  );
};

export default App;
