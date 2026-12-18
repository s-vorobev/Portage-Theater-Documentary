import { useTransform } from 'motion/react'

// Style for content that fades in while rising `distance` px into place, as
// `progress` (a 0 → 1 MotionValue) advances. Spread it into a motion element's
// `style`.
export function useRiseIn(progress, distance) {
  const y = useTransform(progress, [0, 1], [distance, 0])
  return { y, opacity: progress }
}
