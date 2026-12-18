import { cx } from '../../lib/classNames'
import './Stage.css'

// Positions its content over a <Stage>. `box` is { x, y, width, height } in
// the background image's pixels. Renders a <div> unless `as` says otherwise.
function StageItem({ box, as: Element = 'div', className, style, ...props }) {
  return (
    <Element
      className={cx('stage-item', className)}
      style={{
        '--x': box.x,
        '--y': box.y,
        '--width': box.width,
        '--height': box.height,
        ...style,
      }}
      {...props}
    />
  )
}

export default StageItem
