import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000/api';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// API functions for different endpoints
export const apiService = {
  // Health check
  health: () => api.get('/health').then(res => res.data),
  
  // Orders (removed)
  
  // Attendance
  getAttendance: () => api.get('/attendance').then(res => res.data),
  getAttendanceByDate: (date: string) => api.get('/attendance', { params: { date } }).then(res => res.data),
  clockIn: (workerId: number) => api.post('/attendance/clock-in', { workerId }).then(res => res.data),
  clockOut: (workerId: number) => api.post('/attendance/clock-out', { workerId }).then(res => res.data),
  getAttendanceRange: (start: string, end: string) => api.get('/attendance/range', { params: { start, end } }).then(res => res.data),
  getWagesToday: () => api.get('/attendance/wages/today').then(res => res.data),
  getWagesRange: (start: string, end: string) => api.get('/attendance/wages/range', { params: { start, end } }).then(res => res.data),
  exportAttendanceCsv: (start: string, end: string) => api.get('/attendance/export', { params: { start, end }, responseType: 'blob' }).then(res => res.data),
  exportWagesCsv: (start: string, end: string) => api.get('/attendance/wages/export', { params: { start, end }, responseType: 'blob' }).then(res => res.data),
  
  // Inventory
  getInventory: () => api.get('/inventory').then(res => res.data),
  exportInventory: () => api.get('/inventory/export', { responseType: 'blob' }).then(res => res.data),
  createInventoryItem: (data: any) => api.post('/inventory', data).then(res => res.data),
  updateInventoryItem: (id: number, data: any) => api.put(`/inventory/${id}`, data).then(res => res.data),
  deleteInventoryItem: (id: number) => api.delete(`/inventory/${id}`).then(res => res.data),
  recordStockMovement: (id: number, data: { type: 'in' | 'out'; quantity: number; note?: string }) =>
    api.post(`/inventory/${id}/move`, data).then(res => res.data),
  getMovements: (id: number) => api.get(`/inventory/${id}/movements`).then(res => res.data),
  
  // Leaf Collection
  getLeafCollections: (params?: any) => api.get('/leaf-collection', { params }).then(res => res.data),
  getTodayCollections: () => api.get('/leaf-collection/today').then(res => res.data),
  getCollectionStats: (params?: any) => api.get('/leaf-collection/stats', { params }).then(res => res.data),
  createCollection: (data: any) => api.post('/leaf-collection', data).then(res => res.data),
  updateCollection: (id: number, data: any) => api.put(`/leaf-collection/${id}`, data).then(res => res.data),
  deleteCollection: (id: number) => api.delete(`/leaf-collection/${id}`).then(res => res.data),
  getFields: () => api.get('/leaf-collection/fields').then(res => res.data),
  getBatches: () => api.get('/leaf-collection/batches').then(res => res.data),
  exportCollections: (params?: any) => api.get('/leaf-collection/export', { params }).then(res => res.data),
  
  // Leaf Collection
  getLeafCollection: () => api.get('/leaf-collection').then(res => res.data),
  
  // Notifications
  getNotifications: () => api.get('/notifications').then(res => res.data),
  acknowledgeNotification: (id: string) => api.post(`/notifications/${id}/acknowledge`).then(res => res.data),
  
  // Procurement
  // Vendors
  getVendors: () => api.get('/procurement/vendors').then(res => res.data),
  createVendor: (data: any) => api.post('/procurement/vendors', data).then(res => res.data),
  // Purchase Orders
  getPOs: () => api.get('/procurement/po').then(res => res.data),
  createPO: (data: any) => api.post('/procurement/po', data).then(res => res.data),
  updatePO: (id: number, data: any) => api.put(`/procurement/po/${id}`, data).then(res => res.data),
  deletePO: (id: number) => api.delete(`/procurement/po/${id}`).then(res => res.data),
  // Budget
  getBudget: () => api.get('/procurement/budget').then(res => res.data),
  exportBudget: () => api.get('/procurement/budget/export', { responseType: 'blob' }).then(res => res.data),
  contactVendor: (id: number) => api.post(`/procurement/vendors/${id}/contact`).then(res => res.data),
  
  // Reports
  getReports: () => api.get('/reports').then(res => res.data),
  
  // Workers
  getWorkers: () => api.get('/workers').then(res => res.data),
  createWorker: (data: any) => api.post('/workers', data).then(res => res.data),
  updateWorker: (id: number, data: any) => api.put(`/workers/${id}`, data).then(res => res.data),
  deleteWorker: (id: number) => api.delete(`/workers/${id}`).then(res => res.data),
  
  // Calendar
  getCalendar: (params?: { date?: string; start?: string; end?: string }) => api.get('/calendar', { params }).then(res => res.data),
  createCalendarEvent: (data: { title: string; type?: string; date: string; time: string; location?: string; notes?: string }) => api.post('/calendar', data).then(res => res.data),
  updateCalendarEvent: (id: number, data: Partial<{ title: string; type?: string; date: string; time: string; location?: string; notes?: string }>) => api.put(`/calendar/${id}`, data).then(res => res.data),
  deleteCalendarEvent: (id: number) => api.delete(`/calendar/${id}`).then(res => res.data),

  // Auth
  login: (username: string, password: string) => api.post('/auth/login', { username, password }).then(res => res.data),
  me: (token: string) => api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } }).then(res => res.data),
};

export default api;