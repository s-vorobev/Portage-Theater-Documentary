// Helpers for describing StageItem boxes, all in background-image pixels.

// A box of the given size whose center sits at (centerX, centerY).
export function boxAround(centerX, centerY, width, height) {
  return { x: centerX - width / 2, y: centerY - height / 2, width, height }
}
