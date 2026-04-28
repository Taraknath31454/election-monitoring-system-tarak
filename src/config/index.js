export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export const getApiUrl = (path) => `${API_BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
