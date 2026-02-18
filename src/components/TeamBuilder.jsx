import { useState, useEffect } from 'react'
import api from '../utils/api.js'

export default function TeamBuilder({ currentUser, socket }) {
  const [players, setPlayers] = useState([])
  const [selectedPlayers, setSelectedPlayers] = useState([])
  const [captain, setCaptain] = useState(null)
  const [team, setTeam] = useState(null)
  const [filter, setFilter] = useState({ country: '', role: '', search: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showAddPlayer, setShowAddPlayer] = useState(false)
  const [newPlayer, setNewPlayer] = useState({ name: '', country: '', role: 'Batsman' })
  
  const countries = ['India', 'Australia', 'England', 'Pakistan', 'New Zealand', 'South Africa', 'West Indies', 'Sri Lanka', 'Bangladesh', 'Afghanistan', 'Ireland', 'Scotland', 'Netherlands', 'Nepal', 'Oman', 'Papua New Guinea']

  useEffect(() => {
    fetchPlayers()
    fetchTeam()
  }, [])

  useEffect(() => {
    socket.on('teamUpdated', () => {
      fetchTeam()
    })

    return () => {
      socket.off('teamUpdated')
    }
  }, [socket])

  const fetchPlayers = async () => {
    try {
      const response = await api.get('/api/players')
      setPlayers(response.data)
    } catch (error) {
      console.error('Error fetching players:', error)
    }
  }

  const fetchTeam = async () => {
    try {
      const userId = currentUser.id || currentUser._id
      const response = await api.get(`/api/teams/user/${userId}`)
      setTeam(response.data)
      if (response.data) {
        setSelectedPlayers(response.data.players.map(p => p.playerId._id || p.playerId))
        setCaptain(response.data.captain._id || response.data.captain)
      }
    } catch (error) {
      if (error.response?.status === 403) {
        setError('Unauthorized: You can only view your own team')
        setTimeout(() => setError(''), 3000)
      } else if (error.response?.status !== 404) {
        console.error('Error fetching team:', error)
      }
    }
  }

  const handlePlayerToggle = (playerId) => {
    if (selectedPlayers.includes(playerId)) {
      setSelectedPlayers(selectedPlayers.filter(id => id !== playerId))
      if (captain === playerId) {
        setCaptain(null)
      }
    } else {
      if (selectedPlayers.length >= 20) {
        setError('Team can only have 20 players')
        setTimeout(() => setError(''), 3000)
        return
      }

      const player = players.find(p => p._id === playerId)
      const countryCount = selectedPlayers.reduce((count, id) => {
        const p = players.find(pl => pl._id === id)
        return p && p.country === player.country ? count + 1 : count
      }, 0)

      if (countryCount >= 2) {
        setError(`Cannot select more than 2 players from ${player.country}`)
        setTimeout(() => setError(''), 3000)
        return
      }

      setSelectedPlayers([...selectedPlayers, playerId])
    }
  }

  const handleSaveTeam = async () => {
    if (selectedPlayers.length !== 20) {
      setError('Team must have exactly 20 players')
      setTimeout(() => setError(''), 3000)
      return
    }

    if (!captain) {
      setError('Please select a captain')
      setTimeout(() => setError(''), 3000)
      return
    }

    try {
      const userId = currentUser.id || currentUser._id
      await api.post('/api/teams', {
        userId: userId,
        players: selectedPlayers.map(id => ({ playerId: id })),
        captain
      })
      setSuccess('Team saved successfully!')
      setTimeout(() => setSuccess(''), 3000)
      fetchTeam()
    } catch (error) {
      setError(error.response?.data?.error || 'Error saving team')
      setTimeout(() => setError(''), 3000)
    }
  }

  const filteredPlayers = players.filter(player => {
    if (filter.country && player.country !== filter.country) return false
    if (filter.role && player.role !== filter.role) return false
    if (filter.search && !player.name.toLowerCase().includes(filter.search.toLowerCase())) return false
    return true
  })

  const availableCountries = [...new Set(players.map(p => p.country))].sort()

  const handleAddPlayer = async (e) => {
    e.preventDefault()
    try {
      await api.post('/api/players', newPlayer)
      setNewPlayer({ name: '', country: '', role: 'Batsman' })
      setShowAddPlayer(false)
      setSuccess('Player added successfully!')
      setTimeout(() => setSuccess(''), 3000)
      fetchPlayers()
    } catch (error) {
      setError(error.response?.data?.error || 'Error adding player')
      setTimeout(() => setError(''), 3000)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Team Builder</h1>
          <p className="text-gray-400">Select 20 players (max 2 per country) and choose your captain</p>
        </div>
        <button
          onClick={() => setShowAddPlayer(!showAddPlayer)}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-md font-medium transition"
        >
          {showAddPlayer ? 'Cancel' : '+ Add Player'}
        </button>
      </div>

      {showAddPlayer && (
        <div className="mb-6 bg-dark-card p-6 rounded-lg border border-dark-border">
          <h2 className="text-xl font-bold mb-4">Add New Player</h2>
          <form onSubmit={handleAddPlayer} className="grid grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Player Name</label>
              <input
                type="text"
                value={newPlayer.name}
                onChange={(e) => setNewPlayer({ ...newPlayer, name: e.target.value })}
                className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Country</label>
              <select
                value={newPlayer.country}
                onChange={(e) => setNewPlayer({ ...newPlayer, country: e.target.value })}
                className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                required
              >
                <option value="">Select Country</option>
                {countries.map(country => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Role</label>
              <select
                value={newPlayer.role}
                onChange={(e) => setNewPlayer({ ...newPlayer, role: e.target.value })}
                className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                required
              >
                <option value="Batsman">Batsman</option>
                <option value="Bowler">Bowler</option>
                <option value="All-rounder">All-rounder</option>
                <option value="Wicket-keeper">Wicket-keeper</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full px-4 py-2 bg-dark-accent hover:bg-blue-600 rounded-md font-medium transition"
              >
                Add Player
              </button>
            </div>
          </form>
        </div>
      )}

      {error && (
        <div className="mb-4 p-4 bg-red-900/50 border border-red-600 rounded-md text-red-200">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-900/50 border border-green-600 rounded-md text-green-200">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-dark-card p-6 rounded-lg border border-dark-border mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-2">Search</label>
                <input
                  type="text"
                  value={filter.search}
                  onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                  placeholder="Search players..."
                  className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Country</label>
                <select
                  value={filter.country}
                  onChange={(e) => setFilter({ ...filter, country: e.target.value })}
                  className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                >
                  <option value="">All Countries</option>
                  {availableCountries.length > 0 ? (
                    availableCountries.map(country => (
                      <option key={country} value={country}>{country}</option>
                    ))
                  ) : (
                    countries.map(country => (
                      <option key={country} value={country}>{country}</option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Role</label>
                <select
                  value={filter.role}
                  onChange={(e) => setFilter({ ...filter, role: e.target.value })}
                  className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                >
                  <option value="">All Roles</option>
                  <option value="Batsman">Batsman</option>
                  <option value="Bowler">Bowler</option>
                  <option value="All-rounder">All-rounder</option>
                  <option value="Wicket-keeper">Wicket-keeper</option>
                </select>
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto space-y-2">
              {filteredPlayers.map(player => {
                const isSelected = selectedPlayers.includes(player._id)
                const isCaptain = captain === player._id
                const countryCount = selectedPlayers.filter(id => {
                  const p = players.find(pl => pl._id === id)
                  return p && p.country === player.country
                }).length

                return (
                  <div
                    key={player._id}
                    onClick={() => handlePlayerToggle(player._id)}
                    className={`p-3 rounded-md border cursor-pointer transition ${
                      isSelected
                        ? 'bg-dark-accent/20 border-dark-accent'
                        : 'bg-dark-bg border-dark-border hover:border-dark-accent'
                    } ${isCaptain ? 'ring-2 ring-yellow-500' : ''}`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold">{player.name}</span>
                          {isCaptain && (
                            <span className="px-2 py-1 bg-yellow-600 text-xs rounded">C</span>
                          )}
                        </div>
                        <div className="text-sm text-gray-400">
                          {player.country} • {player.role}
                        </div>
                      </div>
                      <div className="text-sm text-gray-400">
                        {countryCount}/2
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-dark-card p-6 rounded-lg border border-dark-border sticky top-4">
            <h2 className="text-xl font-bold mb-4">
              My Team ({selectedPlayers.length}/20)
            </h2>

            {selectedPlayers.length > 0 && (
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Select Captain</label>
                <select
                  value={captain || ''}
                  onChange={(e) => setCaptain(e.target.value)}
                  className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                >
                  <option value="">Choose captain...</option>
                  {selectedPlayers.map(playerId => {
                    const player = players.find(p => p._id === playerId)
                    return player ? (
                      <option key={playerId} value={playerId}>
                        {player.name}
                      </option>
                    ) : null
                  })}
                </select>
              </div>
            )}

            <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
              {selectedPlayers.map(playerId => {
                const player = players.find(p => p._id === playerId)
                if (!player) return null
                return (
                  <div
                    key={playerId}
                    className={`p-2 rounded-md border ${
                      captain === playerId
                        ? 'bg-yellow-900/30 border-yellow-600'
                        : 'bg-dark-bg border-dark-border'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-sm">{player.name}</span>
                      {captain === playerId && (
                        <span className="text-xs text-yellow-400">C</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            <button
              onClick={handleSaveTeam}
              disabled={selectedPlayers.length !== 20 || !captain}
              className="w-full px-4 py-2 bg-dark-accent hover:bg-blue-600 rounded-md font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save Team
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
