import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Devices
export const deviceAPI = {
  getAll: (skip = 0, limit = 100) => api.get('/devices', { params: { skip, limit } }),
  getById: (id) => api.get(`/devices/${id}`),
  create: (data) => api.post('/devices', data),
  delete: (id) => api.delete(`/devices/${id}`),
};

// Scanning
export const scanAPI = {
  scanNetwork: (networkRange, scanType = 'quick', ports = null) =>
    api.post('/scan-network', { network_range: networkRange, scan_type: scanType, ports }),
  scanDevice: (ipAddress, scanType = 'full') =>
    api.post(`/scan-device/${ipAddress}`, { scan_type: scanType }),
  getScan: (id) => api.get(`/scan/${id}`),
};

// Vulnerabilities
export const vulnerabilityAPI = {
  getAll: (deviceId = null, severity = null) =>
    api.get('/vulnerabilities', { params: { device_id: deviceId, severity } }),
  getById: (id) => api.get(`/vulnerabilities/${id}`),
};

// Protocols
export const protocolAPI = {
  getAll: (deviceId = null) =>
    api.get('/protocols', { params: { device_id: deviceId } }),
  analyze: (deviceId) => api.get(`/analyze-protocols/${deviceId}`),
};

// Reports
export const reportAPI = {
  generate: (deviceIds, reportType = 'json') =>
    api.post('/generate-report', { device_ids: deviceIds, report_type: reportType }),
  getById: (id) => api.get(`/report/${id}`),
  download: (id) => api.get(`/report/${id}/download`),
};

// Statistics
export const statisticsAPI = {
  get: () => api.get('/statistics'),
};

export default api;
