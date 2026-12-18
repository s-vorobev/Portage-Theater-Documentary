import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { mockScreenWidth } from './mockScreenWidth'

// jsdom has no matchMedia. Default to a desktop-sized screen; tests can call
// mockScreenWidth() to change it.
mockScreenWidth(1440)

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  mockScreenWidth(1440)
  window.history.replaceState(null, '', '/')
})
