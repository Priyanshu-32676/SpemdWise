import api from './api';

/**
 * Service managing monthly category budgets.
 */
export const budgetService = {
  /**
   * Fetches monthly budgets with computed status for current user.
   */
  async getBudgets(month, year) {
    const params = {};
    if (month) params.month = month;
    if (year) params.year = year;
    const res = await api.get('/budgets', { params });
    return res.data || res;
  },

  /**
   * Creates a new budget. Returns 409 if duplicate exists.
   */
  async createBudget(payload) {
    const res = await api.post('/budgets', payload);
    return res.data || res;
  },

  /**
   * Single budget lookup.
   */
  async getBudget(id) {
    const res = await api.get(`/budgets/${id}`);
    return res.data || res;
  },

  /**
   * Updates budget limit.
   */
  async updateBudget(id, monthlyLimit) {
    const res = await api.put(`/budgets/${id}`, { monthlyLimit });
    return res.data || res;
  },

  /**
   * Deletes a budget.
   */
  async deleteBudget(id) {
    const res = await api.delete(`/budgets/${id}`);
    return res.data || res;
  },
};

export default budgetService;
