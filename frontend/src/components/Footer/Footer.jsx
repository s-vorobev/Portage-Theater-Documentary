import { motion } from 'motion/react'
import { RISE_DISTANCE } from '../../config/motion'
import { useRiseIn } from '../../hooks/useRiseIn'
import { cx } from '../../lib/classNames'
import { PARTNER_LOGOS, SOCIAL_LINKS } from './footerLinks'
import './Footer.css'

// Site footer: partner logos, the brand mark and social links. Rises into
// view as `reveal` (a 0 → 1 MotionValue) advances.
function Footer({ reveal }) {
  const riseIn = useRiseIn(reveal, RISE_DISTANCE.footer)

  return (
    <motion.footer className="footer" style={riseIn}>
      <div className="footer-main">
        <div className="footer-partners">
          {PARTNER_LOGOS.map((logo) => (
            <img
              key={logo.src}
              className={cx('footer-partner', logo.className)}
              src={logo.src}
              alt={logo.alt}
            />
          ))}
        </div>

        <div className="footer-center">
          <img
            className="footer-brand"
            src="/images/logos/portage-neon.webp"
            alt="Portage Theater Documentary"
          />
          <p className="footer-copyright">
            © {new Date().getFullYear()} Portage Theater Documentary. All rights
            reserved.
          </p>
        </div>

        <div className="footer-social">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.name}
              className="footer-social-link"
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.name}
              title={link.name}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={link.path} fill="currentColor" />
              </svg>
            </a>
          ))}
        </div>
      </div>
    </motion.footer>
  )
}

export default Footer
