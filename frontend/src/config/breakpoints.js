// Viewport widths where the layout changes. CSS media queries can't read JS,
// so the same numbers appear in the stylesheets; keep them in sync.
//   ≤ 480px   phone: the stage hugs the bottom of the screen
//   ≤ 1024px  mobile layout: portrait art, fullscreen video
export const MOBILE_MAX_WIDTH = 1024

export const MOBILE_QUERY = `(max-width: ${MOBILE_MAX_WIDTH}px)`
