import { useCallback, useState } from 'react'

const STORAGE_KEY = 'portage-admin-token'

// The admin token for this browser tab. Kept in sessionStorage, so it survives
// reloads but is forgotten when the tab closes. '' means signed out.
export function useSessionToken() {
  const [token, setToken] = useState(
    () => sessionStorage.getItem(STORAGE_KEY) ?? '',
  )

  const signIn = useCallback((nextToken) => {
    sessionStorage.setItem(STORAGE_KEY, nextToken)
    setToken(nextToken)
  }, [])

  const signOut = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY)
    setToken('')
  }, [])

  return { token, signIn, signOut }
}
