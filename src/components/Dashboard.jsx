import { useState } from 'react'
import api from '../utils/api.js'

export default function Dashboard({ currentUser, onLogin, socket }) {
  const [isRegister, setIsRegister] = useState(false)
  const [loginForm, setLoginForm] = useState({ username: '', email: '', password: '', isAdmin: false })
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await api.post('/api/auth/login', {
        username: loginForm.username,
        password: loginForm.password
      })
      
      // Store token and user info
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('fantasyUser', JSON.stringify(response.data.user))
      
      onLogin(response.data.user)
    } catch (error) {
      setError(error.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await api.post('/api/auth/register', {
        username: loginForm.username,
        email: loginForm.email,
        password: loginForm.password,
        isAdmin: loginForm.isAdmin
      })
      
      // Store token and user info
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('fantasyUser', JSON.stringify(response.data.user))
      
      onLogin(response.data.user)
    } catch (error) {
      setError(error.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const fetchMatches = async () => {
    try {
      const response = await api.get('/api/matches')
      setMatches(response.data)
    } catch (error) {
      console.error('Error fetching matches:', error)
    }
  }

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto mt-20 p-6 bg-dark-card rounded-lg border border-dark-border">
        <div className="flex justify-center mb-6">
          <button
            onClick={() => setIsRegister(false)}
            className={`px-4 py-2 ${!isRegister ? 'bg-dark-accent' : 'bg-dark-bg'} rounded-l-md transition`}
          >
            Login
          </button>
          <button
            onClick={() => setIsRegister(true)}
            className={`px-4 py-2 ${isRegister ? 'bg-dark-accent' : 'bg-dark-bg'} rounded-r-md transition`}
          >
            Register
          </button>
        </div>

        <h2 className="text-2xl font-bold mb-6">{isRegister ? 'Register' : 'Login'}</h2>
        
        {error && (
          <div className="mb-4 p-3 bg-red-900/50 border border-red-600 rounded-md text-red-200 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={isRegister ? handleRegister : handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Username</label>
            <input
              type="text"
              value={loginForm.username}
              onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
              className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
              required
            />
          </div>
          {isRegister && (
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                required
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
              required
              minLength={6}
            />
          </div>
          {isRegister && (
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isAdmin"
                checked={loginForm.isAdmin}
                onChange={(e) => setLoginForm({ ...loginForm, isAdmin: e.target.checked })}
                className="mr-2"
              />
              <label htmlFor="isAdmin" className="text-sm">Admin Access</label>
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 bg-dark-accent hover:bg-blue-600 rounded-md font-medium transition disabled:opacity-50"
          >
            {loading ? (isRegister ? 'Registering...' : 'Logging in...') : (isRegister ? 'Register' : 'Login')}
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome, {currentUser.username}!</h1>
        <p className="text-gray-400">ICC T20 World Cup 2026 - Private Fantasy League</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-dark-card p-6 rounded-lg border border-dark-border">
          <h3 className="text-lg font-semibold mb-2">My Team</h3>
          <p className="text-gray-400 text-sm mb-4">Create and manage your fantasy team</p>
          <a
            href="/team"
            className="text-dark-accent hover:underline"
          >
            Go to Team Builder →
          </a>
        </div>
        <div className="bg-dark-card p-6 rounded-lg border border-dark-border">
          <h3 className="text-lg font-semibold mb-2">Leaderboard</h3>
          <p className="text-gray-400 text-sm mb-4">Check your ranking</p>
          <a
            href="/leaderboard"
            className="text-dark-accent hover:underline"
          >
            View Leaderboard →
          </a>
        </div>
        {currentUser.isAdmin && (
          <div className="bg-dark-card p-6 rounded-lg border border-dark-border">
            <h3 className="text-lg font-semibold mb-2">Admin Panel</h3>
            <p className="text-gray-400 text-sm mb-4">Manage matches and stats</p>
            <a
              href="/admin"
              className="text-dark-accent hover:underline"
            >
              Open Admin Panel →
            </a>
          </div>
        )}
      </div>

      <div className="bg-dark-card p-6 rounded-lg border border-dark-border">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Upcoming Matches</h2>
          <button
            onClick={fetchMatches}
            className="px-4 py-2 bg-dark-accent hover:bg-blue-600 rounded-md text-sm font-medium transition"
          >
            Refresh
          </button>
        </div>
        {matches.length === 0 ? (
          <p className="text-gray-400">No matches found. {currentUser.isAdmin && 'Add matches in Admin Panel.'}</p>
        ) : (
          <div className="space-y-3">
            {matches.map((match) => (
              <div key={match._id} className="p-4 bg-dark-bg rounded-md border border-dark-border">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-semibold">{match.team1}</span>
                    <span className="mx-2 text-gray-400">vs</span>
                    <span className="font-semibold">{match.team2}</span>
                  </div>
                  <span className="text-sm text-gray-400">
                    {new Date(match.date).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
