'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import PlayerCard from '@/components/PlayerCard'
import { duprApi, DuprPlayer } from '@/lib/dupr-api'
import { Search, AlertCircle, Users } from 'lucide-react'

export default function SearchPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [players, setPlayers] = useState<DuprPlayer[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasSearched, setHasSearched] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, authLoading, router])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!searchQuery.trim()) {
      setError('Please enter a search term')
      return
    }

    try {
      setLoading(true)
      setError('')
      setHasSearched(true)

      const results = await duprApi.searchPlayers(searchQuery.trim(), 20)
      setPlayers(results.players)
    } catch (err: any) {
      setError(err.message || 'Failed to search players')
      setPlayers([])
    } finally {
      setLoading(false)
    }
  }

  const handleViewAnalytics = (player: DuprPlayer) => {
    if (player.id) {
      router.push(`/analytics?playerId=${player.id}&playerName=${encodeURIComponent(player.name)}`)
    }
  }

  if (authLoading) {
    return (
      <Layout title="Search Players">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title="Search Players">
      <div className="space-y-8">
        <div className="card p-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
                Search for DUPR players by name, email, or location
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="search"
                  type="text"
                  className="input pl-10"
                  placeholder="Enter player name, email, or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading || !searchQuery.trim()}
              className="btn btn-primary disabled:opacity-50"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Searching...
                </div>
              ) : (
                'Search Players'
              )}
            </button>
          </form>

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
              <AlertCircle className="w-5 h-5 mr-2" />
              {error}
            </div>
          )}
        </div>

        {hasSearched && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Search Results
                {players.length > 0 && (
                  <span className="text-gray-500 text-base font-normal ml-2">
                    ({players.length} player{players.length !== 1 ? 's' : ''} found)
                  </span>
                )}
              </h2>
            </div>

            {loading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : players.length === 0 ? (
              <div className="card p-8 text-center">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No players found</h3>
                <p className="text-gray-600">
                  Try adjusting your search terms or search for a different player name.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {players.map((player, index) => (
                  <PlayerCard
                    key={player.id || index}
                    player={player}
                    onViewAnalytics={() => handleViewAnalytics(player)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {!hasSearched && (
          <div className="card p-8 text-center">
            <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Search DUPR Players</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Use the search bar above to find other DUPR players. You can search by name, 
              email address, or location to discover players in your area or connect with opponents.
            </p>
          </div>
        )}
      </div>
    </Layout>
  )
}