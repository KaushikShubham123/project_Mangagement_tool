import { useSelector, useDispatch } from 'react-redux';
import { loginThunk, registerThunk, logoutThunk, clearError } from '../store/slices/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, isLoading, isInitializing, error } = useSelector(
    (state) => state.auth
  );

  return {
    user,
    isAuthenticated,
    isLoading,
    isInitializing,
    error,
    login: (credentials) => dispatch(loginThunk(credentials)),
    register: (userData) => dispatch(registerThunk(userData)),
    logout: () => dispatch(logoutThunk()),
    clearError: () => dispatch(clearError()),
  };
};
