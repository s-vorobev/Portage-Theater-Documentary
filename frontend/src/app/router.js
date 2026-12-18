import { useSyncExternalStore } from 'react'

// A minimal client-side router. The site has two pages, so a full routing
// library would cost far more than it gives: this tracks the URL path and
// updates it with the History API, keeping back/forward buttons working.

const NAVIGATE_EVENT = 'app:navigate'

function subscribe(onChange) {
  window.addEventListener('popstate', onChange)
  window.addEventListener(NAVIGATE_EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(NAVIGATE_EVENT, onChange)
  }
}

// "/interior/" and "/interior" are the same page.
function currentPath() {
  return window.location.pathname.replace(/(.)\/+$/, '$1')
}

export function usePathname() {
  return useSyncExternalStore(subscribe, currentPath)
}

export function navigate(path) {
  if (path === currentPath()) return
  window.history.pushState(null, '', path)
  window.dispatchEvent(new Event(NAVIGATE_EVENT))
}
