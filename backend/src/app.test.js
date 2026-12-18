import { describe, expect, it } from 'vitest'
import { api } from '../test/helpers.js'

describe('app', () => {
  it('responds to health checks', async () => {
    const res = await api().raw.get('/health')

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok' })
  })

  it('returns JSON 404 for unknown routes', async () => {
    const res = await api().get('/nope')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Not found' })
  })

  it('returns 400 for malformed JSON', async () => {
    const res = await api()
      .put('/content/main_info')
      .set('Content-Type', 'application/json')
      .send('{"body":')

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('sets security headers and hides the framework', async () => {
    const res = await api().raw.get('/health')

    expect(res.headers['x-content-type-options']).toBe('nosniff')
    expect(res.headers['cross-origin-resource-policy']).toBe('cross-origin')
    expect(res.headers).not.toHaveProperty('x-powered-by')
  })

  it.each([
    'https://portage.example',
    'https://www.portage.example',
    'https://admin.portage.example',
  ])('allows CORS from %s', async (origin) => {
    const res = await api().raw.get('/health').set('Origin', origin)

    expect(res.headers['access-control-allow-origin']).toBe(origin)
  })

  it('does not allow CORS from other origins', async () => {
    const res = await api()
      .raw.get('/health')
      .set('Origin', 'https://evil.example')

    expect(res.headers).not.toHaveProperty('access-control-allow-origin')
  })

  it('answers preflights for the custom submission header', async () => {
    const res = await api()
      .raw.options('/api/v1/submissions')
      .set('Origin', 'https://portage.example')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'x-recaptcha-token')

    expect(res.status).toBe(204)
    expect(res.headers['access-control-allow-headers']).toBe(
      'x-recaptcha-token',
    )
    expect(res.headers['access-control-max-age']).toBe('600')
  })
})
