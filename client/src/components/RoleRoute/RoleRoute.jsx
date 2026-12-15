import { useContext } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthContext } from '../../contexts/Auth/AuthContext.jsx';

function RoleRoute({ allowedRoles }) {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const userRoles = Array.isArray(user.role)
    ? user.role
    : user.role
      ? [user.role]
      : [];
  const isAuthorized = userRoles.some((role) => allowedRoles.includes(role));

  return isAuthorized ? <Outlet /> : <Navigate to="/" replace />;
}

export default RoleRoute;
