import axios from 'axios';

/**
 * SpendWise Centralized API Client
 * 
 * STRICT RULES:
 * 1. withCredentials: true ensures HttpOnly session cookies (JSESSIONID)
 *    are automatically attached to every request.
 * 2. Never attach Authorization Bearer headers (Session auth, not JWT).
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 15000,
});

// Response Interceptor: Standardize response unwrapping & error handling
api.interceptors.response.use(
  (response) => {
    // Backend wraps success in ApiResponse: { success: true, message: "...", data: { ... } }
    return response.data;
  },
  (error) => {
    const errorResponse = error.response?.data;
    const status = error.response?.status;

    // Handle session expiration or unauthenticated access
    if (status === 401) {
      // Dispatch a custom event so AuthContext can cleanly handle logout/redirect
      window.dispatchEvent(new CustomEvent('spendwise:unauthorized'));
    }

    // Construct human-readable error
    const normalizedError = {
      status: status || 500,
      message: errorResponse?.message || error.message || 'Network error occurred. Please try again.',
      validationErrors: errorResponse?.validationErrors || null,
      raw: error,
    };

    return Promise.reject(normalizedError);
  }
);

export default api;
