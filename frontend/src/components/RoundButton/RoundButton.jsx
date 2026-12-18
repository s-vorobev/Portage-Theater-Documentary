import { cx } from '../../lib/classNames'
import './RoundButton.css'

// A small circular icon button that floats over images and video. The parent
// positions it through `className`.
function RoundButton({ label, className, children, ...props }) {
  return (
    <button
      type="button"
      className={cx('round-button', className)}
      aria-label={label}
      {...props}
    >
      {children}
    </button>
  )
}

export default RoundButton
