import axios from 'axios';

/**
 * Normalizes the API base URL to ensure clean, predictable routing.
 * Ensures the /api/v1 prefix is automatically present even if the environment variable
 * provides only the origin (e.g. 'https://spemdwise-backend.onrender.com').
 */
const resolveBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL;
  if (!envUrl) {
    return 'http://localhost:8080/api/v1';
  }
  let clean = envUrl.trim().replace(/\/+$/, '');
  if (!clean.endsWith('/api/v1')) {
    if (clean.endsWith('/api')) {
      clean += '/v1';
    } else {
      clean += '/api/v1';
    }
  }
  return clean;
};

export const API_BASE_URL = resolveBaseUrl();

/**
 * SpendWise Centralized API Client
 * 
 * STRICT RULES:
 * 1. withCredentials: true ensures HttpOnly session cookies (JSESSIONID)
 *    are automatically attached to every request.
 * 2. Never attach Authorization Bearer headers (Session auth, not JWT).
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 60000, // 60s timeout accommodates Render free tier cold start times
});

// Response Interceptor: Standardize response unwrapping & diagnostic error extraction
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
      window.dispatchEvent(new CustomEvent('spendwise:unauthorized'));
    }

    // Extract detailed backend message or field validation errors
    let detailedMessage = errorResponse?.message;
    if (errorResponse?.validationErrors && Array.isArray(errorResponse.validationErrors) && errorResponse.validationErrors.length > 0) {
      detailedMessage = errorResponse.validationErrors.join(', ');
    }

    // Fallback for network issues, connection aborts, or Render cold starts
    if (!detailedMessage) {
      if (error.code === 'ERR_NETWORK') {
        detailedMessage = 'Unable to connect to SpendWise backend. If using Render free tier, the server may take 30-50 seconds to wake up from cold standby. Please retry momentarily.';
      } else if (error.code === 'ECONNABORTED') {
        detailedMessage = 'Request timed out after 15 seconds while waiting for backend response.';
      } else {
        detailedMessage = error.message || 'An unexpected network error occurred. Please try again.';
      }
    }

    const normalizedError = {
      status: status || 500,
      message: detailedMessage,
      validationErrors: errorResponse?.validationErrors || null,
      raw: error,
    };

    return Promise.reject(normalizedError);
  }
);

export default api;
