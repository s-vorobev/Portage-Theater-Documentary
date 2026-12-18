import { useCallback, useSyncExternalStore } from 'react'
import { MOBILE_QUERY } from '../config/breakpoints'

// Whether a CSS media query currently matches; re-renders when it changes.
export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const mediaQuery = window.matchMedia(query)
      mediaQuery.addEventListener('change', onChange)
      return () => mediaQuery.removeEventListener('change', onChange)
    },
    [query],
  )

  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}

export function useIsMobile() {
  return useMediaQuery(MOBILE_QUERY)
}
