import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import api from '../api';
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Link,
  Alert,
  InputAdornment,
  IconButton
} from '@mui/material';
import { Visibility, VisibilityOff, LockOutlined } from '@mui/icons-material';
import { jwtDecode } from "jwt-decode";


interface JwtPayload {
  roles: string[];
  sub: string;    
  exp: number;
}

interface LoginProps {
  setIsAuthenticated: (value: boolean) => void;
  setUserRoles: React.Dispatch<React.SetStateAction<string[]>>;
}

const LoginPage: React.FC<LoginProps> = ({ setIsAuthenticated, setUserRoles }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); // New state
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  const [successMessage, setSuccessMessage] = useState('');

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');
  setSuccessMessage('');

  // 1. Validation for Registration
  if (!isLogin && password !== confirmPassword) {
    setError("Passwords do not match!");
    return;
  }
  
  const payload = { email: username, password };
  const endpoint = isLogin ? "http://localhost:8888/api/auth/login" : "http://localhost:8888/api/auth/register";

  try {
    const response = await api.post(endpoint, payload);
    const user = response.data;

    if (isLogin) {
      // --- LOGIN FLOW ---
      const { accessToken } = user; // Assuming backend returns { token: "..." }
      console.log(accessToken)

      // Save the token in a secure cookie
      Cookies.set('auth_token', accessToken, { 
        secure: true, 
        sameSite: 'strict', 
        expires: 1 // 1 day
      });

      const decoded = jwtDecode<JwtPayload>(accessToken);
      const roles = decoded.roles || [];

      setUserRoles(roles);
      setIsAuthenticated(true);

      if (roles.includes("ADMIN")) {
        navigate("/admin-dashboard");
      } else {
        navigate("/welcome");
      }
      
      console.log(roles);

    } else {
      // --- REGISTRATION FLOW ---
      setIsLogin(true); // Flip UI back to Login mode
      setSuccessMessage("Account created! Please login with your credentials.");
      
      // Reset sensitive fields
      setPassword('');
      setConfirmPassword('');
      setUsername(username); // Keep the username filled for convenience
    }
  } catch (err: any) {
    // If the backend returns a 400 Bad Request, show the specific message
    const message = err.response?.data?.message || err.response?.data || "Authentication failed";
    setError(message);
  }
};

  return (
    <Box 
      sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        bgcolor: '#f5f5f5',
        backgroundImage: 'linear-gradient(rgba(78, 52, 46, 0.05), rgba(78, 52, 46, 0.05))'
      }}
    >
      <Container maxWidth="xs">
        <Card sx={{ borderRadius: 4, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
              <Box sx={{ bgcolor: '#4e342e', p: 1, borderRadius: '50%', mb: 1, color: 'white' }}>
                <LockOutlined />
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 700, color: '#4e342e' }}>
                {isLogin ? "Welcome Back" : "Create Account"}
              </Typography>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Username"
                variant="outlined"
                margin="normal"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              
              <TextField
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                variant="outlined"
                margin="normal"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              {/* Confirm Password Field (Shown only during registration) */}
              {!isLogin && (
                <TextField
                  fullWidth
                  label="Confirm Password"
                  type={showPassword ? 'text' : 'password'}
                  variant="outlined"
                  margin="normal"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  error={password !== confirmPassword && confirmPassword !== ''}
                  helperText={
                    password !== confirmPassword && confirmPassword !== '' 
                      ? "Passwords must match" 
                      : ""
                  }
                />
              )}
              
              <Button
                fullWidth
                type="submit"
                variant="contained"
                size="large"
                sx={{ 
                  mt: 3, 
                  mb: 2, 
                  bgcolor: '#4e342e', 
                  '&:hover': { bgcolor: '#3e2723' },
                  borderRadius: 2,
                  py: 1.5,
                  fontWeight: 'bold'
                }}
              >
                {isLogin ? "Login" : "Register"}
              </Button>

              <Box sx={{ textAlign: 'center' }}>
                <Link
                  component="button"
                  variant="body2"
                  onClick={(e) => {
                    e.preventDefault();
                    setIsLogin(!isLogin);
                    setError('');
                    setConfirmPassword('');
                  }}
                  sx={{ color: '#4e342e' }}
                >
                  {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
                </Link>
              </Box>
            </form>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default LoginPage;