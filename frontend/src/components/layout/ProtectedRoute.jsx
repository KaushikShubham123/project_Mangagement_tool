import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FullPageSpinner } from '../ui/Spinner';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isInitializing } = useSelector((state) => state.auth);
  const location = useLocation();

  if (isInitializing) return <FullPageSpinner />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
