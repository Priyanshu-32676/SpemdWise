import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Probes /auth/me to verify current session cookie on mount.
   * STRICT: No JWT tokens or localStorage used.
   */
  const checkAuth = useCallback(async () => {
    try {
      setLoading(true);
      const res = await authService.getCurrentUser();
      setUser(res?.data || res);
    } catch (err) {
      // 401 or network failure means user is not authenticated
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Check if returning from a successful Google OAuth redirect
    if (window.location.search.includes('oauth_success=true')) {
      toast.success('Successfully signed in with Google!');
      window.history.replaceState({}, '', window.location.pathname);
    }

    checkAuth();

    // Listen for 401 unauthenticated events from api.js interceptor
    const handleUnauthorized = () => {
      setUser(null);
    };

    window.addEventListener('spendwise:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('spendwise:unauthorized', handleUnauthorized);
    };
  }, [checkAuth]);

  /**
   * Log in user: Browser automatically stores HttpOnly session cookie.
   */
  const login = async (email, password) => {
    const res = await authService.login(email, password);
    const userData = res?.data || res;
    setUser(userData);
    return userData;
  };

  /**
   * Register new user account.
   */
  const register = async (fullName, email, password) => {
    const res = await authService.register(fullName, email, password);
    return res?.data || res;
  };

  /**
   * Invalidate session on server and clear local state.
   */
  const logout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
