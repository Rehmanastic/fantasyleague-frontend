import { Link } from 'react-router-dom'

export default function Navbar({ currentUser, onLogout }) {
  return (
    <nav className="bg-dark-card border-b border-dark-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="text-xl font-bold text-dark-accent">
              ICC T20 World Cup 2026
            </Link>
            <div className="flex space-x-4">
              <Link 
                to="/leaderboard" 
                className="px-3 py-2 rounded-md text-sm font-medium hover:bg-dark-border transition"
              >
                Leaderboard
              </Link>
              {currentUser && (
                <Link 
                  to="/team" 
                  className="px-3 py-2 rounded-md text-sm font-medium hover:bg-dark-border transition"
                >
                  My Team
                </Link>
              )}
              {currentUser?.isAdmin && (
                <Link 
                  to="/admin" 
                  className="px-3 py-2 rounded-md text-sm font-medium hover:bg-dark-border transition"
                >
                  Admin Panel
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center">
            {currentUser ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm">{currentUser.username}</span>
                <button
                  onClick={onLogout}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md text-sm font-medium transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <span className="text-sm text-gray-400">Not logged in</span>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
