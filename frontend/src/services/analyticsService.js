import api from './api';

/**
 * Service managing financial analytics and dashboard summaries.
 */
export const analyticsService = {
  /**
   * Fetches monthly KPI summary, budget performance, and recent transactions.
   */
  async getDashboardSummary(month, year) {
    const params = {};
    if (month) params.month = month;
    if (year) params.year = year;
    const res = await api.get('/analytics/dashboard', { params });
    return res.data || res;
  },

  /**
   * Fetches category breakdown, 6-month trends, and automated insights.
   */
  async getOverview(month, year) {
    const params = {};
    if (month) params.month = month;
    if (year) params.year = year;
    const res = await api.get('/analytics/overview', { params });
    return res.data || res;
  },
};

export default analyticsService;
