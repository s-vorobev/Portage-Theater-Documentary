// Joins class names, skipping empty ones: cx('a', isOn && 'b') → 'a b' or 'a'.
export function cx(...names) {
  return names.filter(Boolean).join(' ')
}
