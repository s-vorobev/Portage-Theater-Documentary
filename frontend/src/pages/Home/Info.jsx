import { motion } from 'motion/react'
import Footer from '../../components/Footer/Footer'
import { RISE_DISTANCE } from '../../config/motion'
import { useFetched } from '../../hooks/useFetched'
import { useRiseIn } from '../../hooks/useRiseIn'
import { getContent } from '../../lib/api'
import { contentToHtml } from '../../lib/richText'
import './Info.css'

const CONTENT_SLUG = 'main_info'

// The info screen: admin-edited text about the project, plus the footer.
// Both rise into view as `reveal` (a 0 → 1 MotionValue) advances.
function Info({ reveal }) {
  const { data: content } = useFetched(getContent, CONTENT_SLUG)
  const riseIn = useRiseIn(reveal, RISE_DISTANCE.infoText)

  return (
    <section className="page info">
      <motion.div className="info-content" style={riseIn}>
        <div
          className="info-text"
          // contentToHtml sanitizes the admin-authored rich text.
          dangerouslySetInnerHTML={{
            __html: contentToHtml(content?.body ?? ''),
          }}
        />
      </motion.div>

      <Footer reveal={reveal} />
    </section>
  )
}

export default Info
