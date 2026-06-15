import { apiRequest } from './client';

export function getProducts(params = {}) {
  return apiRequest('/products', { params });
}

export function getProductById(id) {
  return apiRequest(`/products/${id}`);
}

export function createProduct(payload) {
  return apiRequest('/products', {
    method: 'POST',
    body: payload,
  });
}

export function updateProduct(id, payload) {
  return apiRequest(`/products/${id}`, {
    method: 'PUT',
    body: payload,
  });
}

export function deleteProduct(id) {
  return apiRequest(`/products/${id}`, {
    method: 'DELETE',
  });
}
