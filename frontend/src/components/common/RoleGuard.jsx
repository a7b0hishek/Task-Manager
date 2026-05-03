import useRole from '../../hooks/useRole';

/**
 * Role-based access control component
 * Conditionally renders children based on user role
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Content to render if authorized
 * @param {string|string[]} props.role - Required role(s)
 * @param {React.ReactNode} [props.fallback] - Fallback UI if not authorized
 * @returns {React.ReactNode}
 */
export const RoleGuard = ({ children, role, fallback = null }) => {
  const { hasRole, hasAnyRole } = useRole();

  const isAuthorized = Array.isArray(role)
    ? hasAnyRole(role)
    : hasRole(role);

  if (!isAuthorized) {
    return fallback;
  }

  return children;
};

export default RoleGuard;
