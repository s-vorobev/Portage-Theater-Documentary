// Animation timing, easing and ranges, shared so motion stays consistent.

// Slow start and slow end: maps t (0 → 1) to eased progress.
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

// Lenis smooth-scroll settings.
export const SMOOTH_SCROLL = {
  wheelMultiplier: 2,
}

// After the user stops scrolling, glide to the nearest full page.
export const SNAP = {
  inputIdleMs: 120,
  duration: 1.2,
  easing: easeInOutCubic,
}

// The home page's scroll-driven transition from the exterior to the info
// screen. Each entry maps scroll progress (`input`) to a value (`output`).
export const HOME_TRANSITION = {
  exteriorScale: { input: [0, 1], output: [1, 1.18] },
  exteriorBlur: { input: [0, 1], output: ['blur(0px)', 'blur(12px)'] },
  exteriorDim: { input: [0, 1], output: [0, 0.55] },
  infoOpacity: { input: [0.3, 0.75], output: [0, 1] },
  infoScale: { input: [0, 1], output: [1.08, 1] },
  textReveal: { input: [0.5, 0.9], output: [0, 1] },
}

// How far (px) content rises while it fades in during the text reveal.
export const RISE_DISTANCE = {
  infoText: 48,
  footer: 40,
}
