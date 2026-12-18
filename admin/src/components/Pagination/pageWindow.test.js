import { describe, expect, it } from 'vitest'
import { pageWindow } from './pageWindow'

describe('pageWindow', () => {
  it('lists every page when they all fit', () => {
    expect(pageWindow(1, 3)).toEqual([1, 2, 3])
    expect(pageWindow(1, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('shows the first pages with a trailing ellipsis at the start', () => {
    expect(pageWindow(1, 10)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis'])
  })

  it('centers the current page with ellipses on both sides', () => {
    expect(pageWindow(6, 10)).toEqual([
      'start-ellipsis',
      4,
      5,
      6,
      7,
      8,
      'end-ellipsis',
    ])
  })

  it('shows the last pages with a leading ellipsis at the end', () => {
    expect(pageWindow(10, 10)).toEqual(['start-ellipsis', 6, 7, 8, 9, 10])
  })
})
