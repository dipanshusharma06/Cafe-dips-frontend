import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import WelcomePage from './pages/WelcomePage';
import ErrorPage from './pages/ErrorPage';
import ProtectedRoute from "./ProtectedRoute";
import Cookies from 'js-cookie';
import { Box, CircularProgress } from '@mui/material';
import OrderPage from './pages/OrderPage';
import AdminDashboard from './pages/AdminDashboard';
import { jwtDecode } from "jwt-decode";
import { decode } from 'punycode';
import PublicRoute from './PublicRoute';

interface JwtPayload {
  roles: string[]; // Or 'authorities', check your specific backend naming
  email: string;     // Usually the username/email
  expiration: number;     // Expiration timestamp
}

function App() {
  // Initialize state from Cookies
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => !!Cookies.get('auth_token'));

  const [userRoles, setUserRoles] = useState<string[]>(() => {
    const token = Cookies.get('auth_token');
    if (token) {
      try {
        const decoded = jwtDecode<JwtPayload>(token);
        console.log(decoded);
        return decoded.roles || []; 
      } catch (error) {
        console.error("Token decoding failed", error);
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    const token = Cookies.get('auth_token');
    if (!token) {
      setIsAuthenticated(false);
      setUserRoles([]);
    }
  }, []);

  return (
    <Router>
      <Routes>
        {/* Pass both setters to LoginPage so it can update the global state */}
        <Route 
          path="/" 
          element={
            <PublicRoute isAuthenticated={isAuthenticated} userRoles={userRoles}>
              <LoginPage setIsAuthenticated={setIsAuthenticated} setUserRoles={setUserRoles} />
            </PublicRoute>
          } 
        />

        {/* Regular User Route */}
        <Route 
          path="/welcome" 
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated} userRoles={userRoles}>
              <WelcomePage setIsAuthenticated={setIsAuthenticated} />
            </ProtectedRoute>
          } 
        />

        {/* Admin Only Route */}
        <Route 
          path="/admin-dashboard" 
          element={
            <ProtectedRoute 
              isAuthenticated={isAuthenticated} 
              userRoles={userRoles} 
              requiredRole="ADMIN" 
            >
              <AdminDashboard 
                setIsAuthenticated={setIsAuthenticated} 
                setUserRoles={setUserRoles} 
              />
            </ProtectedRoute>
          } 
        />

        {/* Order Page should probably be protected too! */}
        <Route 
          path="/order-success" 
          element={
            <ProtectedRoute 
              isAuthenticated={isAuthenticated}
              userRoles={userRoles}>
              <OrderPage />
            </ProtectedRoute>
          } 
        />

        <Route path="/error" element={<ErrorPage />} />
        <Route path="*" element={<ErrorPage />} />
      </Routes>
    </Router>
  );
}

export default App;