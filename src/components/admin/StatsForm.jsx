import { useState, useEffect } from 'react'
import api from '../../utils/api.js'

export default function StatsForm({ matches, players, selectedMatch, onMatchSelect }) {
  const [formData, setFormData] = useState({
    matchId: '',
    playerId: '',
    runs: 0,
    ballsFaced: 0,
    fours: 0,
    sixes: 0,
    wickets: 0,
    oversBowled: 0,
    runsConceded: 0,
    dotBalls: 0,
    maidens: 0,
    catches: 0,
    runouts: 0,
    runoutAssists: 0,
    stumpings: 0
  })
  const [existingStats, setExistingStats] = useState([])
  const [editingStats, setEditingStats] = useState(null)

  useEffect(() => {
    if (formData.matchId) {
      fetchStats()
    }
  }, [formData.matchId])

  const fetchStats = async () => {
    try {
      const response = await api.get(`/api/stats/match/${formData.matchId}`)
      setExistingStats(response.data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingStats) {
        await api.put(`/api/stats/${editingStats._id}`, formData)
      } else {
        await api.post('/api/stats', formData)
      }
      resetForm()
      fetchStats()
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message))
    }
  }

  const resetForm = () => {
    setFormData({
      matchId: formData.matchId,
      playerId: '',
      runs: 0,
      ballsFaced: 0,
      fours: 0,
      sixes: 0,
      wickets: 0,
      oversBowled: 0,
      runsConceded: 0,
      dotBalls: 0,
      maidens: 0,
      catches: 0,
      runouts: 0,
      runoutAssists: 0,
      stumpings: 0
    })
    setEditingStats(null)
  }

  const handleEdit = (stats) => {
    setEditingStats(stats)
    setFormData({
      matchId: stats.matchId._id || stats.matchId,
      playerId: stats.playerId._id || stats.playerId,
      runs: stats.runs || 0,
      ballsFaced: stats.ballsFaced || 0,
      fours: stats.fours || 0,
      sixes: stats.sixes || 0,
      wickets: stats.wickets || 0,
      oversBowled: stats.oversBowled || 0,
      runsConceded: stats.runsConceded || 0,
      dotBalls: stats.dotBalls || 0,
      maidens: stats.maidens || 0,
      catches: stats.catches || 0,
      runouts: stats.runouts || 0,
      runoutAssists: stats.runoutAssists || 0,
      stumpings: stats.stumpings || 0
    })
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete these stats?')) return
    try {
      await api.delete(`/api/stats/${id}`)
      fetchStats()
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message))
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-dark-card p-6 rounded-lg border border-dark-border">
        <h2 className="text-xl font-bold mb-4">Select Match</h2>
        <select
          value={formData.matchId}
          onChange={(e) => {
            setFormData({ ...formData, matchId: e.target.value })
            onMatchSelect(e.target.value)
          }}
          className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
        >
          <option value="">Select a match</option>
          {matches.map(match => (
            <option key={match._id} value={match._id}>
              Match {match.matchNumber}: {match.team1} vs {match.team2}
            </option>
          ))}
        </select>
      </div>

      {formData.matchId && (
        <>
          <div className="bg-dark-card p-6 rounded-lg border border-dark-border">
            <h2 className="text-xl font-bold mb-4">
              {editingStats ? 'Edit Player Stats' : 'Add Player Stats'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Player</label>
                <select
                  value={formData.playerId}
                  onChange={(e) => setFormData({ ...formData, playerId: e.target.value })}
                  className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                  required
                >
                  <option value="">Select player</option>
                  {players.map(player => (
                    <option key={player._id} value={player._id}>
                      {player.name} ({player.country})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-dark-bg p-4 rounded-md border border-dark-border">
                  <h3 className="font-semibold mb-3">Batting Stats</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm mb-1">Runs</label>
                      <input
                        type="number"
                        value={formData.runs}
                        onChange={(e) => setFormData({ ...formData, runs: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 bg-dark-card border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Balls Faced</label>
                      <input
                        type="number"
                        value={formData.ballsFaced}
                        onChange={(e) => setFormData({ ...formData, ballsFaced: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 bg-dark-card border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Fours</label>
                      <input
                        type="number"
                        value={formData.fours}
                        onChange={(e) => setFormData({ ...formData, fours: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 bg-dark-card border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Sixes</label>
                      <input
                        type="number"
                        value={formData.sixes}
                        onChange={(e) => setFormData({ ...formData, sixes: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 bg-dark-card border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                        min="0"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-dark-bg p-4 rounded-md border border-dark-border">
                  <h3 className="font-semibold mb-3">Bowling Stats</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm mb-1">Wickets</label>
                      <input
                        type="number"
                        value={formData.wickets}
                        onChange={(e) => setFormData({ ...formData, wickets: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 bg-dark-card border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Overs Bowled</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.oversBowled}
                        onChange={(e) => setFormData({ ...formData, oversBowled: parseFloat(e.target.value) || 0 })}
                        className="w-full px-3 py-2 bg-dark-card border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Runs Conceded</label>
                      <input
                        type="number"
                        value={formData.runsConceded}
                        onChange={(e) => setFormData({ ...formData, runsConceded: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 bg-dark-card border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Dot Balls</label>
                      <input
                        type="number"
                        value={formData.dotBalls}
                        onChange={(e) => setFormData({ ...formData, dotBalls: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 bg-dark-card border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Maidens</label>
                      <input
                        type="number"
                        value={formData.maidens}
                        onChange={(e) => setFormData({ ...formData, maidens: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 bg-dark-card border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                        min="0"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-dark-bg p-4 rounded-lg border border-dark-border">
                  <h3 className="font-semibold mb-3">Fielding Stats</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm mb-1">Catches</label>
                      <input
                        type="number"
                        value={formData.catches}
                        onChange={(e) => setFormData({ ...formData, catches: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 bg-dark-card border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Runouts (Direct)</label>
                      <input
                        type="number"
                        value={formData.runouts}
                        onChange={(e) => setFormData({ ...formData, runouts: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 bg-dark-card border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Runout Assists</label>
                      <input
                        type="number"
                        value={formData.runoutAssists}
                        onChange={(e) => setFormData({ ...formData, runoutAssists: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 bg-dark-card border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Stumpings</label>
                      <input
                        type="number"
                        value={formData.stumpings}
                        onChange={(e) => setFormData({ ...formData, stumpings: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 bg-dark-card border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                        min="0"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  className="px-6 py-2 bg-dark-accent hover:bg-blue-600 rounded-md font-medium transition"
                >
                  {editingStats ? 'Update Stats' : 'Add Stats'}
                </button>
                {editingStats && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-6 py-2 bg-gray-600 hover:bg-gray-700 rounded-md font-medium transition"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="bg-dark-card p-6 rounded-lg border border-dark-border">
            <h2 className="text-xl font-bold mb-4">Stats for Selected Match</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-dark-border">
                    <th className="text-left py-2 px-4">Player</th>
                    <th className="text-right py-2 px-4">Runs</th>
                    <th className="text-right py-2 px-4">Wickets</th>
                    <th className="text-right py-2 px-4">Points</th>
                    <th className="text-right py-2 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {existingStats.map((stat) => (
                    <tr key={stat._id} className="border-b border-dark-border">
                      <td className="py-2 px-4">{stat.playerId?.name || 'N/A'}</td>
                      <td className="py-2 px-4 text-right">{stat.runs || 0}</td>
                      <td className="py-2 px-4 text-right">{stat.wickets || 0}</td>
                      <td className="py-2 px-4 text-right font-semibold text-dark-accent">
                        {stat.fantasyPoints?.toFixed(1) || 0}
                      </td>
                      <td className="py-2 px-4 text-right">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(stat)}
                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm transition"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(stat._id)}
                            className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm transition"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
