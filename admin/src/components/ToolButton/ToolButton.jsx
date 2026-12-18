import { cx } from '../../lib/classNames'
import './ToolButton.css'

// A compact outlined button, used in the editor toolbar and the pagination.
// `isActive` highlights it (e.g. the current page).
function ToolButton({ isActive, className, ...props }) {
  return (
    <button
      type="button"
      className={cx('tool-button', isActive && 'tool-button-active', className)}
      {...props}
    />
  )
}

export default ToolButton
