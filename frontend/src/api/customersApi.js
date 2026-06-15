import { apiRequest } from './client';

export function getCustomers(params = {}) {
  return apiRequest('/customers', { params });
}

export function getCustomerById(id) {
  return apiRequest(`/customers/${id}`);
}

export function createCustomer(payload) {
  return apiRequest('/customers', {
    method: 'POST',
    body: payload,
  });
}
