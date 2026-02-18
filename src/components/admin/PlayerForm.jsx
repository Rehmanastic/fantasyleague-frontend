import { useState } from 'react'
import api from '../../utils/api.js'

export default function PlayerForm({ players, onUpdate }) {
  const [formData, setFormData] = useState({
    name: '',
    country: '',
    role: 'Batsman'
  })
  const [editingPlayer, setEditingPlayer] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingPlayer) {
        await api.put(`/api/players/${editingPlayer._id}`, formData)
      } else {
        await api.post('/api/players', formData)
      }
      setFormData({ name: '', country: '', role: 'Batsman' })
      setEditingPlayer(null)
      onUpdate()
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message))
    }
  }

  const handleEdit = (player) => {
    setEditingPlayer(player)
    setFormData({
      name: player.name,
      country: player.country,
      role: player.role
    })
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this player?')) return
    try {
      await api.delete(`/api/players/${id}`)
      onUpdate()
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message))
    }
  }

  const countries = ['India', 'Australia', 'England', 'Pakistan', 'New Zealand', 'South Africa', 'West Indies', 'Sri Lanka', 'Bangladesh', 'Afghanistan', 'Ireland', 'Scotland', 'Netherlands', 'Nepal', 'Oman', 'Papua New Guinea']

  return (
    <div className="space-y-6">
      <div className="bg-dark-card p-6 rounded-lg border border-dark-border">
        <h2 className="text-xl font-bold mb-4">
          {editingPlayer ? 'Edit Player' : 'Add New Player'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Player Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Country</label>
              <select
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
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
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-md text-dark-text focus:outline-none focus:ring-2 focus:ring-dark-accent"
                required
              >
                <option value="Batsman">Batsman</option>
                <option value="Bowler">Bowler</option>
                <option value="All-rounder">All-rounder</option>
                <option value="Wicket-keeper">Wicket-keeper</option>
              </select>
            </div>
          </div>
          <div className="flex space-x-4">
            <button
              type="submit"
              className="px-6 py-2 bg-dark-accent hover:bg-blue-600 rounded-md font-medium transition"
            >
              {editingPlayer ? 'Update Player' : 'Add Player'}
            </button>
            {editingPlayer && (
              <button
                type="button"
                onClick={() => {
                  setEditingPlayer(null)
                  setFormData({ name: '', country: '', role: 'Batsman' })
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
        <h2 className="text-xl font-bold mb-4">All Players</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border">
                <th className="text-left py-2 px-4">Name</th>
                <th className="text-left py-2 px-4">Country</th>
                <th className="text-left py-2 px-4">Role</th>
                <th className="text-right py-2 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {players.map((player) => (
                <tr key={player._id} className="border-b border-dark-border">
                  <td className="py-2 px-4">{player.name}</td>
                  <td className="py-2 px-4">{player.country}</td>
                  <td className="py-2 px-4">{player.role}</td>
                  <td className="py-2 px-4 text-right">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => handleEdit(player)}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(player._id)}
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
    </div>
  )
}
