import { useMemo } from 'react'
import ContentPanel from '../components/ContentPanel/ContentPanel'
import Login from '../components/Login/Login'
import SubmissionsPanel from '../components/SubmissionsPanel/SubmissionsPanel'
import { createAdminApi } from '../lib/api'
import { useSessionToken } from './useSessionToken'
import './App.css'

// Asks for the admin token, then shows the dashboard. Any request the backend
// rejects as unauthorized signs out and returns to the login screen.
function App() {
  const { token, signIn, signOut } = useSessionToken()
  const api = useMemo(
    () => createAdminApi(token, { onUnauthorized: signOut }),
    [token, signOut],
  )

  if (!token) return <Login onSignIn={signIn} />

  return (
    <main className="admin-layout">
      <SubmissionsPanel api={api} />
      <ContentPanel api={api} />
    </main>
  )
}

export default App
