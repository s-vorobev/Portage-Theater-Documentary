import { describe, expect, it } from 'vitest'
import { boxAround } from './boxes'

describe('boxAround', () => {
  it('centers the box on the given point', () => {
    expect(boxAround(100, 50, 40, 20)).toEqual({
      x: 80,
      y: 40,
      width: 40,
      height: 20,
    })
  })
})
