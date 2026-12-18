import { useCallback, useState } from 'react'
import { navigate } from '../../app/router'
import { ROUTES } from '../../app/routes'
import ContactForm from '../../components/ContactForm/ContactForm'
import SceneButton from '../../components/SceneButton/SceneButton'
import Stage from '../../components/Stage/Stage'
import StageItem from '../../components/Stage/StageItem'
import { DONATE_URL, openInNewTab } from '../../config/links'
import { useIsMobile } from '../../hooks/useMediaQuery'
import { BUTTON_ART, EXTERIOR_LAYOUT } from './exteriorLayout'
import './Exterior.css'

const TITLE = 'The Documentary.'

// The theater's front: the title and the three marquee buttons.
function Exterior() {
  const isMobile = useIsMobile()
  const layout = isMobile ? EXTERIOR_LAYOUT.mobile : EXTERIOR_LAYOUT.desktop
  const [isFormOpen, setIsFormOpen] = useState(false)
  const closeForm = useCallback(() => setIsFormOpen(false), [])

  return (
    <section className="page exterior">
      <Stage background={layout.background}>
        {layout.title && (
          <StageItem as="h1" box={layout.title} className="exterior-title">
            {TITLE}
          </StageItem>
        )}

        <SceneButton
          art={BUTTON_ART.donateNow}
          box={layout.buttons.donateNow}
          label="Donate now"
          onClick={() => openInNewTab(DONATE_URL)}
        />
        <SceneButton
          art={BUTTON_ART.contactUs}
          box={layout.buttons.contactUs}
          label="Contact us"
          onClick={() => setIsFormOpen(true)}
        />
        <SceneButton
          art={BUTTON_ART.viewOurProgress}
          box={layout.buttons.viewOurProgress}
          label="View our progress"
          onClick={() => navigate(ROUTES.interior)}
        />
      </Stage>

      {!layout.title && <h1 className="exterior-banner">{TITLE}</h1>}

      <ContactForm isOpen={isFormOpen} onClose={closeForm} />
    </section>
  )
}

export default Exterior
