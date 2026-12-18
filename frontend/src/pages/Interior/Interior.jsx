import { navigate } from '../../app/router'
import { ROUTES } from '../../app/routes'
import Footage from '../../components/Footage/Footage'
import RoundButton from '../../components/RoundButton/RoundButton'
import Stage from '../../components/Stage/Stage'
import StageItem from '../../components/Stage/StageItem'
import { useIsMobile } from '../../hooks/useMediaQuery'
import { INTERIOR_LAYOUT } from './interiorLayout'
import './Interior.css'

// The theater's auditorium, with the documentary footage on its screen.
function Interior() {
  const isMobile = useIsMobile()

  return (
    <section className="page interior">
      {isMobile ? (
        <div className="interior-fullscreen">
          <Footage name="footage-mobile" />
        </div>
      ) : (
        <Stage background={INTERIOR_LAYOUT.background}>
          <StageItem box={INTERIOR_LAYOUT.screen}>
            <Footage name="footage" />
          </StageItem>
        </Stage>
      )}

      <RoundButton
        className="interior-back"
        label="Back"
        onClick={() => navigate(ROUTES.home)}
      >
        ←
      </RoundButton>
    </section>
  )
}

export default Interior
