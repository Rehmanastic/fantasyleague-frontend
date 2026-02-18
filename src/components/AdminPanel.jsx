import { useState, useEffect } from 'react'
import api from '../utils/api.js'
import MatchForm from './admin/MatchForm'
import PlayerForm from './admin/PlayerForm'
import StatsForm from './admin/StatsForm'

export default function AdminPanel({ socket }) {
  const [activeTab, setActiveTab] = useState('matches')
  const [matches, setMatches] = useState([])
  const [players, setPlayers] = useState([])
  const [selectedMatch, setSelectedMatch] = useState(null)

  useEffect(() => {
    fetchMatches()
    fetchPlayers()

    socket.on('matchCreated', (match) => {
      setMatches(prev => [...prev, match])
    })

    socket.on('matchUpdated', (match) => {
      setMatches(prev => prev.map(m => m._id === match._id ? match : m))
    })

    socket.on('statsUpdated', () => {
      fetchMatches()
    })

    return () => {
      socket.off('matchCreated')
      socket.off('matchUpdated')
      socket.off('statsUpdated')
    }
  }, [socket])

  const fetchMatches = async () => {
    try {
      const response = await api.get('/api/matches')
      setMatches(response.data)
    } catch (error) {
      console.error('Error fetching matches:', error)
    }
  }

  const fetchPlayers = async () => {
    try {
      const response = await api.get('/api/players')
      setPlayers(response.data)
    } catch (error) {
      console.error('Error fetching players:', error)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Panel</h1>

      <div className="flex space-x-4 mb-6 border-b border-dark-border">
        <button
          onClick={() => setActiveTab('matches')}
          className={`px-4 py-2 font-medium transition ${
            activeTab === 'matches'
              ? 'border-b-2 border-dark-accent text-dark-accent'
              : 'text-gray-400 hover:text-dark-text'
          }`}
        >
          Matches
        </button>
        <button
          onClick={() => setActiveTab('players')}
          className={`px-4 py-2 font-medium transition ${
            activeTab === 'players'
              ? 'border-b-2 border-dark-accent text-dark-accent'
              : 'text-gray-400 hover:text-dark-text'
          }`}
        >
          Players
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`px-4 py-2 font-medium transition ${
            activeTab === 'stats'
              ? 'border-b-2 border-dark-accent text-dark-accent'
              : 'text-gray-400 hover:text-dark-text'
          }`}
        >
          Player Stats
        </button>
      </div>

      {activeTab === 'matches' && (
        <MatchForm matches={matches} onUpdate={fetchMatches} />
      )}

      {activeTab === 'players' && (
        <PlayerForm players={players} onUpdate={fetchPlayers} />
      )}

      {activeTab === 'stats' && (
        <StatsForm 
          matches={matches} 
          players={players}
          selectedMatch={selectedMatch}
          onMatchSelect={setSelectedMatch}
        />
      )}
    </div>
  )
}
