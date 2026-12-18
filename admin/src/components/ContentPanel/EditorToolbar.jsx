import { useState } from 'react'
import ToolButton from '../ToolButton/ToolButton'
import ColorPicker from './ColorPicker'
import { FONT_FAMILIES, FONT_SIZES } from './editorOptions'
import ToolbarMenu from './ToolbarMenu'
import './EditorToolbar.css'

// Runs a style command on the selected text, or on the whole document when
// nothing is selected. `focus: false` leaves focus where it is (the color
// picker needs to keep it while dragging and typing).
function styleSelection(editor, applyStyle, { focus = true } = {}) {
  let chain = editor.chain()
  if (focus) chain = chain.focus()
  if (editor.state.selection.empty) chain = chain.selectAll()
  applyStyle(chain).run()
}

const MARKS = [
  { label: 'B', title: 'Bold', toggle: (chain) => chain.toggleBold() },
  { label: 'I', title: 'Italic', toggle: (chain) => chain.toggleItalic() },
  {
    label: 'U',
    title: 'Underline',
    toggle: (chain) => chain.toggleUnderline(),
  },
]

// Formatting controls for the content editor. Disabled until `editor` exists.
function EditorToolbar({ editor }) {
  // Which menu is open: 'size', 'font', 'color' or null.
  const [openMenu, setOpenMenu] = useState(null)
  const [color, setColor] = useState('#ffffff')

  const chooseFromMenu = (applyStyle) => {
    styleSelection(editor, applyStyle)
    setOpenMenu(null)
  }

  const chooseColor = (nextColor) => {
    setColor(nextColor)
    styleSelection(editor, (chain) => chain.setColor(nextColor), {
      focus: false,
    })
  }

  const menuProps = { openMenu, setOpenMenu, disabled: !editor }

  return (
    <div className="editor-toolbar">
      {MARKS.map((mark) => (
        <ToolButton
          key={mark.title}
          className={`editor-toolbar-${mark.title.toLowerCase()}`}
          aria-label={mark.title}
          title={mark.title}
          disabled={!editor}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => mark.toggle(editor.chain().focus()).run()}
        >
          {mark.label}
        </ToolButton>
      ))}

      <ToolbarMenu name="size" label="Size" title="Font size" {...menuProps}>
        <MenuList
          items={FONT_SIZES.map((size) => ({
            key: size,
            label: `${size} pt`,
            onSelect: () =>
              chooseFromMenu((chain) => chain.setFontSize(`${size}pt`)),
          }))}
        />
      </ToolbarMenu>

      <ToolbarMenu name="font" label="Font" title="Font" {...menuProps}>
        <MenuList
          items={FONT_FAMILIES.map((font) => ({
            key: font.value,
            label: font.label,
            style: { fontFamily: font.value },
            onSelect: () =>
              chooseFromMenu((chain) => chain.setFontFamily(font.value)),
          }))}
        />
      </ToolbarMenu>

      <ToolbarMenu
        name="color"
        label={
          <span
            className="editor-toolbar-swatch"
            style={{ backgroundColor: color }}
          />
        }
        title="Text color"
        {...menuProps}
      >
        <ColorPicker color={color} onChange={chooseColor} />
      </ToolbarMenu>
    </div>
  )
}

// A vertical list of choices inside a ToolbarMenu.
function MenuList({ items }) {
  return (
    <div className="editor-toolbar-menu-list" role="menu">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          role="menuitem"
          style={item.style}
          onMouseDown={(event) => event.preventDefault()}
          onClick={item.onSelect}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

export default EditorToolbar
