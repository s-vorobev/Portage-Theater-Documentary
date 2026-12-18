import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { SMOOTH_SCROLL, SNAP } from '../config/motion'

// Smooth scrolling for the whole app. Scroll position resets to the top
// whenever `pathname` changes.
//
// With `snapToScreens`, scrolling also glides to the nearest whole screen as
// soon as the user stops giving input (wheel/touch), rather than once the
// scroll settles. Pages built from full-screen sections turn it on; pages with
// free-flowing content leave it off.
export function useSmoothScroll(pathname, { snapToScreens }) {
  const lenisRef = useRef(null)

  useEffect(() => {
    const lenis = new Lenis({ ...SMOOTH_SCROLL, autoRaf: true })
    lenisRef.current = lenis

    return () => {
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  useEffect(() => {
    const lenis = lenisRef.current
    if (!snapToScreens || !lenis) return

    let idleTimer = null

    const snapToNearestScreen = () => {
      const screenHeight = window.innerHeight
      const current = window.scrollY
      const nearest = Math.round(current / screenHeight) * screenHeight

      if (Math.abs(nearest - current) > 1) {
        lenis.scrollTo(nearest, {
          lerp: 0,
          duration: SNAP.duration,
          easing: SNAP.easing,
        })
      }
    }

    const onInput = () => {
      clearTimeout(idleTimer)
      idleTimer = setTimeout(snapToNearestScreen, SNAP.inputIdleMs)
    }

    lenis.on('virtual-scroll', onInput)

    return () => {
      clearTimeout(idleTimer)
      lenis.off('virtual-scroll', onInput)
    }
  }, [snapToScreens])

  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true })
  }, [pathname])
}
