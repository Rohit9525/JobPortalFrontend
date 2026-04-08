import api from '../axios'

export const adminApi = {
  getAnalytics: () =>
    api.get('/admin/analytics'),

  getDashboard: () =>
    api.get('/admin/dashboard'),
}
