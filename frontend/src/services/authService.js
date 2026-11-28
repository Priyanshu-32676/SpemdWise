import api from './api';

/**
 * Service managing user authentication, registration, session checks, and logout.
 * STRICT: Cookie-based session authentication with JSESSIONID and HttpOnly cookies.
 */
export const authService = {
  /**
   * Authenticates user credentials and issues a secure HttpOnly session cookie.
   */
  async login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    return res.data || res;
  },

  /**
   * Registers a new user account.
   */
  async register(fullName, email, password) {
    const res = await api.post('/auth/register', { fullName, email, password });
    return res.data || res;
  },

  /**
   * Retrieves the currently authenticated user's profile via session cookie.
   */
  async getCurrentUser() {
    const res = await api.get('/auth/me');
    return res.data || res;
  },

  /**
   * Logs out user and destroys server-side session.
   */
  async logout() {
    const res = await api.post('/auth/logout');
    return res.data || res;
  },
};

export default authService;
