import { cx } from '../../lib/classNames'
import './Panel.css'

// A one-line status inside a Panel: loading, empty, or (with `isError`) a
// failure.
function PanelMessage({ isError, children }) {
  return (
    <p
      className={cx('panel-message', isError && 'panel-message-error')}
      role={isError ? 'alert' : undefined}
    >
      {children}
    </p>
  )
}

export default PanelMessage
