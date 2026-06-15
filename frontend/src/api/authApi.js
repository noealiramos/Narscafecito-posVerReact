import { apiRequest } from './client';

export function login(credentials) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: credentials,
  });
}

export function me() {
  return apiRequest('/auth/me');
}
