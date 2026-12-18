import request from 'supertest'
import { API_PREFIX, createApp } from '../src/app.js'

export const ADMIN_HEADERS = {
  Authorization: 'Bearer test-admin-token-0123456789',
}

// A supertest agent for the full app. `path` is relative to the API prefix.
export function api() {
  const agent = request(createApp())
  return {
    get: (path) => agent.get(`${API_PREFIX}${path}`),
    post: (path) => agent.post(`${API_PREFIX}${path}`),
    put: (path) => agent.put(`${API_PREFIX}${path}`),
    raw: agent,
  }
}
