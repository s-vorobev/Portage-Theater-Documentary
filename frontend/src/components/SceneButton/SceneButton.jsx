import StageItem from '../Stage/StageItem'
import './SceneButton.css'

// A button drawn as artwork on a Stage. `art` holds the image URLs for its
// default, hover and pressed looks; CSS swaps between them.
function SceneButton({ art, box, label, onClick }) {
  return (
    <StageItem
      as="button"
      type="button"
      box={box}
      className="scene-button"
      aria-label={label}
      onClick={onClick}
      style={{
        '--art': `url("${art.default}")`,
        '--art-hover': `url("${art.hover}")`,
        '--art-pressed': `url("${art.pressed}")`,
      }}
    />
  )
}

export default SceneButton
