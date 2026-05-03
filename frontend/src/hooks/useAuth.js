import useAuthStore from '../store/auth.store';

/**
 * Custom hook for authentication state and actions
 * @returns {Object} Auth state and methods
 */
export const useAuth = () => {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  return {
    user,
    token,
    isAuthenticated: !!token,
    setAuth,
    clearAuth,
    logout: clearAuth,
  };
};

export default useAuth;
