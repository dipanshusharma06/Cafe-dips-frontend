import React, { ReactElement } from "react";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  isAuthenticated: boolean;
  userRoles: string[];  
  requiredRole?: string; 
  children: ReactElement;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  isAuthenticated, 
  userRoles, 
  requiredRole, 
  children 
}) => {
  // 1. Not logged in? Go to Login
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const roles = userRoles || [];

  // 2. Logged in, but trying to access an Admin page without Admin role?
  if (requiredRole && !roles.includes(requiredRole)) {
    return <Navigate to="/welcome" replace />; // Send them back to the user area
  }

  return children;
};

export default ProtectedRoute;