import React, { ReactElement } from "react";
import { Navigate } from "react-router-dom";

interface PublicRouteProps {
  isAuthenticated: boolean;
  userRoles: string[];
  children: ReactElement;
}

const PublicRoute: React.FC<PublicRouteProps> = ({ isAuthenticated, userRoles, children }) => {
  if (isAuthenticated) {
    // If already logged in, redirect based on role
    return userRoles.includes("ADMIN") 
      ? <Navigate to="/admin-dashboard" replace /> 
      : <Navigate to="/welcome" replace />;
  }

  return children;
};

export default PublicRoute;