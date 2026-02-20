import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { io } from 'socket.io-client'
import Dashboard from './components/Dashboard'
import AdminPanel from './components/AdminPanel'
import TeamBuilder from './components/TeamBuilder'
import Leaderboard from './components/Leaderboard'
import Navbar from './components/Navbar'
import './App.css'
import API_URL from './utils/api.js';
console.log(API_URL);
// App.jsx

// App.jsx
const SOCKET_URL = import.meta.env.VITE_API_URL || 'https://fantasyleague-backend-production-b60e.up.railway.app';

const socket = io(SOCKET_URL, {
  // Start with polling - this is much more reliable on Vercel/Railway
  transports: ['polling', 'websocket'], 
  withCredentials: true,
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 5
});
function App() {
  const [currentUser, setCurrentUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    // Check for stored user and token
    const storedUser = localStorage.getItem('fantasyUser')
    const token = localStorage.getItem('token')
    if (storedUser && token) {
      const user = JSON.parse(storedUser)
      setCurrentUser(user)
      setIsAdmin(user.isAdmin || false)
    }

    socket.on('connect', () => {
      console.log('Connected to server')
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  const handleLogin = (user) => {
    setCurrentUser(user)
    setIsAdmin(user.isAdmin || false)
    localStorage.setItem('fantasyUser', JSON.stringify(user))
  }
  

  const handleLogout = () => {
    setCurrentUser(null)
    setIsAdmin(false)
    localStorage.removeItem('fantasyUser')
    localStorage.removeItem('token')
  }

  return (
    <Router>
      <div className="min-h-screen bg-dark-bg">
        <Navbar currentUser={currentUser} onLogout={handleLogout} />
        <Routes>
          <Route 
            path="/" 
            element={<Dashboard currentUser={currentUser} onLogin={handleLogin} socket={socket} />} 
          />
          <Route 
            path="/admin" 
            element={isAdmin ? <AdminPanel socket={socket} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/team" 
            element={currentUser ? <TeamBuilder currentUser={currentUser} socket={socket} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/leaderboard" 
            element={<Leaderboard socket={socket} currentUser={currentUser} />} 
          />
        </Routes>
      </div>
    </Router>
  )
}

export default App
