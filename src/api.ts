import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import Cookies from 'js-cookie';

// 1. Define Types for the Queue
interface FailedRequest {
  resolve: (token: string) => void;
  reject: (error: any) => void;
}

let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

const api = axios.create({
  baseURL: 'http://localhost:8888/api',
  withCredentials: true,
});

// 2. Helper to clear queue
const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else if (token) prom.resolve(token);
  });
  failedQueue = [];
};

// 3. REQUEST Interceptor
api.interceptors.request.use((config) => {
  const token = Cookies.get('auth_token');
  const authEndpoints = ['/auth/login', '/auth/register', '/auth/refresh'];
  const isAuthRequest = authEndpoints.some(endpoint => config.url?.includes(endpoint));

  if (token && !isAuthRequest) {
    // Use brackets to ensure the header is set correctly
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// 4. RESPONSE Interceptor
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Prevent infinite loops: If the error happened on the refresh endpoint itself
    if (originalRequest.url?.includes('/auth/refresh')) {
      isRefreshing = false;
      return Promise.reject(error);
    }

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers['Authorization'] = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      return new Promise((resolve, reject) => {
        // Use standard axios here to avoid the interceptor loop
        axios.post('http://localhost:8888/api/auth/refresh', {}, { withCredentials: true })
          .then(({ data }) => {
            const newToken = data.accessToken;
            
            Cookies.set('auth_token', newToken, { 
              path: '/', 
              secure: true, 
              sameSite: 'strict' 
            });

            // Update instance and current request
            api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
            originalRequest.headers['Authorization'] = `Bearer ${newToken}`;

            processQueue(null, newToken);
            resolve(api(originalRequest));
          })
          .catch((err) => {
            processQueue(err, null);
            Cookies.remove('auth_token');
            // Avoid redirect loops if already on login
            if (window.location.pathname !== '/') {
                window.location.href = '/';
            }
            reject(err);
          })
          .finally(() => {
            isRefreshing = false;
          });
      });
    }

    return Promise.reject(error);
  }
);

export default api;