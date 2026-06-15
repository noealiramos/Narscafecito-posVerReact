import { apiRequest } from './client';

export function createSale(payload) {
  return apiRequest('/sales', {
    method: 'POST',
    body: payload,
  });
}
