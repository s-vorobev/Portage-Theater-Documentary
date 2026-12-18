import StarterKit from '@tiptap/starter-kit'
import {
  Color,
  FontFamily,
  FontSize,
  TextStyle,
} from '@tiptap/extension-text-style'

// The editor's features, and the choices offered in its toolbar. The public
// site sanitizes this HTML on render, keeping only basic tags and inline
// styles (see frontend/src/lib/richText.js).

export const EDITOR_EXTENSIONS = [
  StarterKit,
  TextStyle,
  Color,
  FontFamily,
  FontSize,
]

export const FONT_SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 36, 48, 72]

export const FONT_FAMILIES = [
  { label: 'Bebas Neue', value: "'Bebas Neue', sans-serif" },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Times New Roman', value: "'Times New Roman', serif" },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica, sans-serif' },
  { label: 'Trebuchet MS', value: "'Trebuchet MS', sans-serif" },
  { label: 'Courier New', value: "'Courier New', monospace" },
]

// The site's palette, offered as one-click text colors.
export const PRESET_COLORS = [
  '#ffffff',
  '#000000',
  '#a61b36',
  '#b23a3a',
  '#ffe08a',
  '#d9d9d9',
  '#999999',
]
