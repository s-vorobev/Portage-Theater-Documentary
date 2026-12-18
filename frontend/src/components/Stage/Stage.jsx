import { cx } from '../../lib/classNames'
import './Stage.css'

// A background image plus a coordinate system matching its pixels. Children
// placed with <StageItem> stay locked to the same spot on the image at every
// screen size, because their position is stored in image pixels and turned
// into percentages of the stage by CSS.
//
// `background` is { src, width, height }, with the image's natural size.
function Stage({ background, className, children }) {
  return (
    <div
      className={cx('stage', className)}
      style={{
        '--stage-width': background.width,
        '--stage-height': background.height,
      }}
    >
      <img
        className="stage-background"
        src={background.src}
        width={background.width}
        height={background.height}
        alt=""
        fetchPriority="high"
      />
      {children}
    </div>
  )
}

export default Stage
