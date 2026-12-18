import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export async function fetchUsage(service) {
  const response = await api.get('/usage', {
    params: service ? { service } : {},
  });
  return response.data;
}
