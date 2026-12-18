import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { HOME_TRANSITION } from '../../config/motion'
import Exterior from './Exterior'
import Info from './Info'
import './Home.css'

// Maps a 0 → 1 MotionValue through one of the HOME_TRANSITION ranges.
function useRange(progress, { input, output }) {
  return useTransform(progress, input, output)
}

// The home page: the theater exterior, which zooms, blurs and darkens as you
// scroll while the info screen fades in over it.
function Home() {
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  const exteriorScale = useRange(scrollYProgress, HOME_TRANSITION.exteriorScale)
  const exteriorBlur = useRange(scrollYProgress, HOME_TRANSITION.exteriorBlur)
  const exteriorDim = useRange(scrollYProgress, HOME_TRANSITION.exteriorDim)
  const infoOpacity = useRange(scrollYProgress, HOME_TRANSITION.infoOpacity)
  const infoScale = useRange(scrollYProgress, HOME_TRANSITION.infoScale)
  // Text and logos rise in a little after the screen itself.
  const textReveal = useRange(scrollYProgress, HOME_TRANSITION.textReveal)

  // The info layer only takes clicks once it fully covers the page, otherwise
  // it would invisibly block the exterior's buttons.
  const infoPointerEvents = useTransform(infoOpacity, (opacity) =>
    opacity >= 0.99 ? 'auto' : 'none',
  )

  return (
    <div ref={containerRef} className="home">
      <div className="home-viewport">
        <motion.div
          className="home-layer home-layer-exterior"
          style={{ scale: exteriorScale, filter: exteriorBlur }}
        >
          <Exterior />
          <motion.div className="home-dim" style={{ opacity: exteriorDim }} />
        </motion.div>

        <motion.div
          className="home-layer home-layer-info"
          style={{
            opacity: infoOpacity,
            scale: infoScale,
            pointerEvents: infoPointerEvents,
          }}
        >
          <Info reveal={textReveal} />
        </motion.div>
      </div>
    </div>
  )
}

export default Home
