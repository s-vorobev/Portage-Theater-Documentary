import { HexColorInput, HexColorPicker } from 'react-colorful'
import { PRESET_COLORS } from './editorOptions'
import './ColorPicker.css'

const HEX_COLOR = /^#[0-9a-f]{6}$/i

// A color wheel, a hex input and the preset swatches. `onChange` only receives
// complete #rrggbb colors, never a half-typed value.
function ColorPicker({ color, onChange }) {
  const handleChange = (nextColor) => {
    if (HEX_COLOR.test(nextColor)) onChange(nextColor)
  }

  return (
    <div className="color-picker">
      <HexColorPicker color={color} onChange={handleChange} />
      <HexColorInput color={color} onChange={handleChange} prefixed />
      <div className="color-picker-presets">
        {PRESET_COLORS.map((preset) => (
          <button
            key={preset}
            type="button"
            className="color-picker-preset"
            style={{ backgroundColor: preset }}
            aria-label={`Color ${preset}`}
            title={preset}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => handleChange(preset)}
          />
        ))}
      </div>
    </div>
  )
}

export default ColorPicker
