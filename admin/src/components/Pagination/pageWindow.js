// How many page numbers the pagination shows at once.
const WINDOW_SIZE = 5

// The page numbers to show around `current` out of `total` pages, with
// 'start-ellipsis' / 'end-ellipsis' marking pages left out on either side.
// e.g. pageWindow(6, 10) → ['start-ellipsis', 4, 5, 6, 7, 8, 'end-ellipsis']
export function pageWindow(current, total) {
  if (total <= WINDOW_SIZE) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const end = Math.min(total, Math.max(current + 2, WINDOW_SIZE))
  const start = Math.max(1, end - WINDOW_SIZE + 1)

  const items = []
  if (start > 1) items.push('start-ellipsis')
  for (let page = start; page <= end; page += 1) items.push(page)
  if (end < total) items.push('end-ellipsis')
  return items
}
