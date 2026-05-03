import useAuth from './useAuth';
import { ROLES } from '../utils/constants';

/**
 * Custom hook for role-based access checking
 * @returns {Object} Role checking methods
 */
export const useRole = () => {
  const { user } = useAuth();
  const userRole = user?.role || null;

  return {
    userRole,
    isAdmin: userRole === ROLES.ADMIN,
    isMember: userRole === ROLES.MEMBER,
    isViewer: userRole === ROLES.VIEWER,
    hasRole: (role) => userRole === role,
    hasAnyRole: (roles) => roles.includes(userRole),
    canEdit: userRole === ROLES.ADMIN || userRole === ROLES.MEMBER,
    canDelete: userRole === ROLES.ADMIN,
    canCreate: userRole === ROLES.ADMIN || userRole === ROLES.MEMBER,
  };
};

export default useRole;
