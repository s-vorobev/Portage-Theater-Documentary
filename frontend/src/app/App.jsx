import Home from '../pages/Home/Home'
import Interior from '../pages/Interior/Interior'
import { usePathname } from './router'
import { ROUTES } from './routes'
import { useSmoothScroll } from './useSmoothScroll'

// Every page, by path. `snapToScreens` makes scrolling settle on whole
// screens, for pages built from full-screen sections.
const PAGES = {
  [ROUTES.home]: { Page: Home, snapToScreens: true },
  [ROUTES.interior]: { Page: Interior, snapToScreens: false },
}

function App() {
  const pathname = usePathname()
  // Unknown paths show the home page.
  const { Page, snapToScreens } = PAGES[pathname] ?? PAGES[ROUTES.home]

  useSmoothScroll(pathname, { snapToScreens })

  return <Page />
}

export default App
