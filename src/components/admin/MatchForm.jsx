import { useState } from 'react'
import api from '../../utils/api.js'

export default function MatchForm({ matches, onUpdate }) {
  const [formData, setFormData] = useState({
    matchNumber: '',
    team1: '',
    team2: '',
    date: '',
    venue: '',
    status: 'upcoming'
  })
  const [editingMatch, setEditingMatch] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingMatch) {
        await api.put(`/api/matches/${editingMatch._id}`, formData)
      } else {
        await api.post('/api/matches', formData)
      }
      setFormData({
        matchNumber: '',
        team1: '',
        team2: '',
        date: '',
        venue: '',
        status: 'upcoming'
      })
      setEditingMatch(null)
      onUpdate()
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message))
    }
  }

  const handleEdit = (match) => {
    setEditingMatch(match)
    setFormData({
      matchNumber: match.matchNumber,
      team1: match.team1,
      team2: match.team2,
      date: new Date(match.date).toISOString().split('T')[0],
      venue: match.venue,
      status: match.status
    })
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this match?')) return
    try {
      await api.delete(`/api/matches/${id}`)
      onUpdate()
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message))
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-dark-card p-6 rounded-lg border border-dark-border">
        <h2 className="text-xl font-bold mb-4">
          {editingMatch ? 'Edit Match' : 'Add New Match'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Match Number</label>
              <input
                type="number"
                value={formData.matchNumber}
                onChange={(e) => setFormData({ ...formData, matchNumber: e.target.value })}
                className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Venue</label>
              <input
                type="text"
                value={formData.venue}
                onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Team 1</label>
              <input
                type="text"
                value={formData.team1}
                onChange={(e) => setFormData({ ...formData, team1: e.target.value })}
                className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Team 2</label>
              <input
                type="text"
                value={formData.team2}
                onChange={(e) => setFormData({ ...formData, team2: e.target.value })}
                className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
              >
                <option value="upcoming">Upcoming</option>
                <option value="live">Live</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          <div className="flex space-x-4">
            <button
              type="submit"
              className="px-6 py-2 bg-dark-accent hover:bg-blue-600 rounded-md font-medium transition"
            >
              {editingMatch ? 'Update Match' : 'Add Match'}
            </button>
            {editingMatch && (
              <button
                type="button"
                onClick={() => {
                  setEditingMatch(null)
                  setFormData({
                    matchNumber: '',
                    team1: '',
                    team2: '',
                    date: '',
                    venue: '',
                    status: 'upcoming'
                  })
                }}
                className="px-6 py-2 bg-gray-600 hover:bg-gray-700 rounded-md font-medium transition"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-dark-card p-6 rounded-lg border border-dark-border">
        <h2 className="text-xl font-bold mb-4">All Matches</h2>
        <div className="space-y-2">
          {matches.map((match) => (
            <div
              key={match._id}
              className="p-4 bg-dark-bg rounded-md border border-dark-border flex justify-between items-center"
            >
              <div>
                <span className="font-semibold">Match {match.matchNumber}:</span>
                <span className="ml-2">{match.team1} vs {match.team2}</span>
                <span className="ml-4 text-sm text-gray-400">
                  {new Date(match.date).toLocaleDateString()} - {match.venue}
                </span>
                <span className={`ml-4 px-2 py-1 rounded text-xs ${
                  match.status === 'live' ? 'bg-green-600' :
                  match.status === 'completed' ? 'bg-gray-600' :
                  'bg-blue-600'
                }`}>
                  {match.status}
                </span>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(match)}
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm transition"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(match._id)}
                  className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm transition"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
