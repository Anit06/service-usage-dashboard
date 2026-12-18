import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
});

export async function fetchUsage(service) {
  const response = await api.get('/usage', {
    params: service ? { service } : {},
  });
  return response.data;
}
