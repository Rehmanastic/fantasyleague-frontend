import { useState, useEffect } from 'react'
import api from '../utils/api.js'

export default function Leaderboard({ socket, currentUser }) {
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState(null)
  const [userBreakdown, setUserBreakdown] = useState(null)

  useEffect(() => {
    fetchLeaderboard()

    socket.on('statsUpdated', () => {
      fetchLeaderboard()
    })

    socket.on('teamUpdated', () => {
      fetchLeaderboard()
    })

    return () => {
      socket.off('statsUpdated')
      socket.off('teamUpdated')
    }
  }, [socket])

  const fetchLeaderboard = async () => {
    try {
      const response = await api.get('/api/leaderboard')
      setLeaderboard(response.data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
      setLoading(false)
    }
  }

  const fetchUserBreakdown = async (userId) => {
    try {
      // Only allow users to view their own breakdown
      const currentUserId = currentUser?.id || currentUser?._id
      if (String(currentUserId) !== String(userId)) {
        alert('You can only view your own team breakdown')
        return
      }
      
      const response = await api.get(`/api/leaderboard/user/${userId}`)
      setUserBreakdown(response.data)
      setSelectedUser(userId)
    } catch (error) {
      if (error.response?.status === 403) {
        alert('Unauthorized: You can only view your own team breakdown')
      } else {
        console.error('Error fetching user breakdown:', error)
      }
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">Loading leaderboard...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Leaderboard</h1>
        <p className="text-gray-400">Real-time fantasy points ranking</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-dark-card rounded-lg border border-dark-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-dark-bg border-b border-dark-border">
                  <tr>
                    <th className="text-left py-4 px-6">Rank</th>
                    <th className="text-left py-4 px-6">Username</th>
                    <th className="text-right py-4 px-6">Total Points</th>
                    <th className="text-center py-4 px-6">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((entry, index) => (
                    <tr
                      key={entry.userId}
                      className={`border-b border-dark-border hover:bg-dark-bg/50 transition ${
                        index < 3 ? 'bg-yellow-900/10' : ''
                      }`}
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center">
                          {index === 0 && <span className="text-2xl mr-2">🥇</span>}
                          {index === 1 && <span className="text-2xl mr-2">🥈</span>}
                          {index === 2 && <span className="text-2xl mr-2">🥉</span>}
                          <span className="font-semibold">{index + 1}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-medium">{entry.username}</td>
                      <td className="py-4 px-6 text-right">
                        <span className="text-xl font-bold text-dark-accent">
                          {entry.totalPoints.toFixed(1)}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        {currentUser && String(currentUser.id || currentUser._id) === String(entry.userId) ? (
                          <button
                            onClick={() => fetchUserBreakdown(entry.userId)}
                            className="px-4 py-2 bg-dark-accent hover:bg-blue-600 rounded-md text-sm font-medium transition"
                          >
                            View My Details
                          </button>
                        ) : (
                          <span className="text-sm text-gray-500">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {leaderboard.length === 0 && (
                    <tr>
                      <td colSpan="4" className="py-8 text-center text-gray-400">
                        No teams found. Create your team to appear on the leaderboard!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          {userBreakdown && (
            <div className="bg-dark-card p-6 rounded-lg border border-dark-border sticky top-4">
              <h2 className="text-xl font-bold mb-4">{userBreakdown.username || 'User'} Breakdown</h2>
              <div className="mb-4">
                <div className="text-3xl font-bold text-dark-accent mb-2">
                  {userBreakdown.totalPoints.toFixed(1)}
                </div>
                <div className="text-sm text-gray-400">Total Points</div>
              </div>

              {userBreakdown.matchBreakdown && userBreakdown.matchBreakdown.length > 0 ? (
                <div className="space-y-3">
                  <h3 className="font-semibold mb-2">Match-wise Points</h3>
                  {userBreakdown.matchBreakdown.map((match, index) => (
                    <div key={index} className="p-3 bg-dark-bg rounded-md border border-dark-border">
                      <div className="text-sm font-medium mb-2">
                        {match.match?.team1} vs {match.match?.team2}
                      </div>
                      <div className="text-lg font-semibold text-dark-accent mb-2">
                        {match.totalPoints.toFixed(1)} pts
                      </div>
                      <div className="text-xs text-gray-400">
                        {match.players?.length || 0} players contributed
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-gray-400">
                  No match data available yet
                </div>
              )}

              {userBreakdown.captain && (
                <div className="mt-4 pt-4 border-t border-dark-border">
                  <div className="text-sm text-gray-400">Captain</div>
                  <div className="font-medium">{userBreakdown.captain.name}</div>
                  <div className="text-xs text-gray-400 mt-1">
                    Earns 2x points
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
