import { useEffect, useRef } from 'react'
import ToolButton from '../ToolButton/ToolButton'
import './ToolbarMenu.css'

// A toolbar button that opens a popover below it. At most one menu is open at
// a time: the toolbar holds the open menu's `name` in `openMenu` and passes
// its setter as `setOpenMenu`. A click anywhere outside the menu closes it.
//
// The button keeps the editor's text selection on mouse down, so the chosen
// style applies to the text that was selected.
function ToolbarMenu({
  name,
  label,
  title,
  openMenu,
  setOpenMenu,
  disabled,
  children,
}) {
  const menuRef = useRef(null)
  const isOpen = openMenu === name

  useEffect(() => {
    if (!isOpen) return

    // Only closes this menu, so going straight from this menu to another
    // menu's button doesn't close the one just opened.
    const onMouseDown = (event) => {
      if (menuRef.current.contains(event.target)) return
      setOpenMenu((current) => (current === name ? null : current))
    }
    document.addEventListener('mousedown', onMouseDown)
    return () => document.removeEventListener('mousedown', onMouseDown)
  }, [isOpen, name, setOpenMenu])

  return (
    <div className="toolbar-menu" ref={menuRef}>
      <ToolButton
        aria-label={title}
        aria-expanded={isOpen}
        title={title}
        disabled={disabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setOpenMenu(isOpen ? null : name)}
      >
        {label}
      </ToolButton>
      {isOpen && <div className="toolbar-menu-popover">{children}</div>}
    </div>
  )
}

export default ToolbarMenu
