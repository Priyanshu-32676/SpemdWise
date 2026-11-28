import api from './api';

/**
 * Service managing financial transactions.
 * Anti-IDOR: Server strictly verifies authenticated user ownership.
 */
export const transactionService = {
  /**
   * Creates an income or expense transaction.
   */
  async createTransaction(payload) {
    const res = await api.post('/transactions', payload);
    return res.data || res;
  },

  /**
   * Fetches paginated & filtered transactions for current user.
   */
  async getTransactions(params = {}) {
    const res = await api.get('/transactions', { params });
    return res.data || res;
  },

  /**
   * Single transaction lookup with Anti-IDOR check.
   */
  async getTransaction(id) {
    const res = await api.get(`/transactions/${id}`);
    return res.data || res;
  },

  /**
   * Updates an existing transaction.
   */
  async updateTransaction(id, payload) {
    const res = await api.put(`/transactions/${id}`, payload);
    return res.data || res;
  },

  /**
   * Deletes a transaction with Anti-IDOR check.
   */
  async deleteTransaction(id) {
    const res = await api.delete(`/transactions/${id}`);
    return res.data || res;
  },
};

export default transactionService;
