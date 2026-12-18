import { describe, expect, it } from 'vitest'
import { expandOrigins, isAllowedOrigin } from './cors.js'

describe('expandOrigins', () => {
  it('expands a bare domain into http/https and www/non-www', () => {
    expect([...expandOrigins(['example.com'])].sort()).toEqual([
      'http://example.com',
      'http://www.example.com',
      'https://example.com',
      'https://www.example.com',
    ])
  })

  it('normalizes schemes, www prefixes and paths to the same set', () => {
    const expected = expandOrigins(['example.com'])

    expect(expandOrigins(['https://www.example.com/admin/'])).toEqual(expected)
    expect(expandOrigins(['HTTP://example.com'])).toEqual(expected)
  })

  it('keeps localhost as-is without a www variant', () => {
    expect([...expandOrigins(['http://localhost:5173'])].sort()).toEqual([
      'http://localhost:5173',
      'https://localhost:5173',
    ])
  })

  it('skips empty values', () => {
    expect(expandOrigins([undefined, '']).size).toBe(0)
  })
})

describe('isAllowedOrigin', () => {
  it('allows requests without an Origin header', () => {
    expect(isAllowedOrigin(undefined)).toBe(true)
  })

  it('only allows localhost origins in development', () => {
    // The test environment is NODE_ENV=test.
    expect(isAllowedOrigin('http://localhost:5173')).toBe(false)
  })
})
