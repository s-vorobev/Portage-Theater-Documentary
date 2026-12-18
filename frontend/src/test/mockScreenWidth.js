// Replaces window.matchMedia with one that answers width queries for a
// screen `width` px wide. Only (max-width: Npx) and (min-width: Npx) are
// understood, which covers every query the app uses.
export function mockScreenWidth(width) {
  window.matchMedia = (query) => {
    const max = query.match(/max-width:\s*(\d+)px/)
    const min = query.match(/min-width:\s*(\d+)px/)
    const matches =
      (!max || width <= Number(max[1])) && (!min || width >= Number(min[1]))

    return {
      matches,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }
  }
}
