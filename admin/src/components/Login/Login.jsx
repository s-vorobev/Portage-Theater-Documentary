import { useState } from 'react'
import { checkToken } from '../../lib/api'
import './Login.css'

// Asks for the admin token and checks it with the backend before signing in.
function Login({ onSignIn }) {
  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  const [isChecking, setIsChecking] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const value = token.trim()
    if (!value) return

    setError('')
    setIsChecking(true)

    try {
      await checkToken(value)
      onSignIn(value)
    } catch (err) {
      setError(
        err.status === 401
          ? 'Incorrect token. Please try again.'
          : 'Something went wrong. Please try again.',
      )
      setIsChecking(false)
    }
  }

  return (
    <div className="login">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1 className="login-title">Admin</h1>
        <p className="login-subtitle">Enter your access token to continue.</p>

        <input
          className="login-input"
          type="password"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="Access token"
          aria-label="Access token"
          autoComplete="current-password"
          autoFocus
        />

        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}

        <button
          className="login-submit"
          type="submit"
          disabled={isChecking || !token.trim()}
        >
          {isChecking ? 'Checking…' : 'Enter'}
        </button>
      </form>
    </div>
  )
}

export default Login
