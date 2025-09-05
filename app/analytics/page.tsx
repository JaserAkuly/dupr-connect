'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import AnalyticsChart from '@/components/AnalyticsChart'
import { duprApi, DuprPlayerAnalytics, DuprPlayer } from '@/lib/dupr-api'
import { database, DuprAccount } from '@/lib/database'
import { Trophy, Target, TrendingUp, Calendar, AlertCircle, User } from 'lucide-react'
import { format } from 'date-fns'

export default function AnalyticsPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [analytics, setAnalytics] = useState<DuprPlayerAnalytics | null>(null)
  const [player, setPlayer] = useState<DuprPlayer | null>(null)
  const [duprAccount, setDuprAccount] = useState<DuprAccount | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const playerId = searchParams.get('playerId')
  const playerName = searchParams.get('playerName')

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
      return
    }

    if (user) {
      loadAnalytics()
    }
  }, [user, authLoading, router, playerId])

  const loadAnalytics = async () => {
    if (!user) return

    try {
      setLoading(true)
      setError('')

      let targetPlayerId = playerId
      let targetPlayerName = playerName || 'Your'

      if (!targetPlayerId) {
        const account = await database.getDuprAccount(user.id)
        if (!account?.dupr_player_id) {
          setError('No DUPR account connected. Please connect your DUPR account first.')
          return
        }
        targetPlayerId = account.dupr_player_id
        targetPlayerName = account.player_name
        setDuprAccount(account)
      }

      const [playerData, analyticsData] = await Promise.all([
        duprApi.getPlayerById(targetPlayerId),
        duprApi.getPlayerAnalytics(targetPlayerId)
      ])

      setPlayer(playerData)
      setAnalytics(analyticsData)
    } catch (err: any) {
      setError(err.message || 'Failed to load analytics data')
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || loading) {
    return (
      <Layout title="Analytics">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    )
  }

  if (error) {
    return (
      <Layout title="Analytics">
        <div className="space-y-8">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 mr-2" />
            {error}
          </div>
          {!playerId && (
            <div className="text-center">
              <button
                onClick={() => router.push('/dashboard')}
                className="btn btn-primary"
              >
                Go to Dashboard
              </button>
            </div>
          )}
        </div>
      </Layout>
    )
  }

  if (!analytics || !player) {
    return (
      <Layout title="Analytics">
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Analytics Data</h3>
          <p className="text-gray-600">Unable to load analytics for this player.</p>
        </div>
      </Layout>
    )
  }

  const title = playerId ? `${playerName || 'Player'} Analytics` : 'Your Analytics'

  return (
    <Layout title={title}>
      <div className="space-y-8">
        <div className="card p-6">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-primary-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{player.name}</h2>
              {player.email && (
                <p className="text-gray-600">{player.email}</p>
              )}
              {player.location && (
                <p className="text-sm text-gray-500">{player.location}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Trophy className="w-6 h-6 text-yellow-600 mr-2" />
                <span className="text-3xl font-bold text-gray-900">
                  {analytics.statistics.currentRating.toFixed(1)}
                </span>
              </div>
              <p className="text-gray-600">Current Rating</p>
              <p className="text-sm text-gray-500">
                High: {analytics.statistics.highestRating.toFixed(1)} | 
                Low: {analytics.statistics.lowestRating.toFixed(1)}
              </p>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Target className="w-6 h-6 text-blue-600 mr-2" />
                <span className="text-3xl font-bold text-gray-900">
                  {analytics.statistics.totalMatches}
                </span>
              </div>
              <p className="text-gray-600">Total Matches</p>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="w-6 h-6 text-green-600 mr-2" />
                <span className="text-3xl font-bold text-green-600">
                  {analytics.statistics.wins}
                </span>
              </div>
              <p className="text-gray-600">Wins</p>
              <p className="text-sm text-gray-500">
                Losses: {analytics.statistics.losses}
              </p>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <span className="text-3xl font-bold text-gray-900">
                  {analytics.statistics.winPercentage.toFixed(1)}%
                </span>
              </div>
              <p className="text-gray-600">Win Rate</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <AnalyticsChart
            ratingData={analytics.ratings}
            matchData={analytics.matches}
            type="rating"
          />

          <AnalyticsChart
            ratingData={analytics.ratings}
            matchData={analytics.matches}
            type="matches"
          />
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Match History</h3>
          {analytics.matches.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Date</th>
                    <th className="text-left py-2">Opponent</th>
                    <th className="text-left py-2">Result</th>
                    <th className="text-left py-2">Score</th>
                    <th className="text-left py-2">Rating Change</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.matches.slice(0, 10).map((match, index) => (
                    <tr key={index} className="border-b">
                      <td className="py-2">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                          {format(new Date(match.date), 'MMM d, yyyy')}
                        </div>
                      </td>
                      <td className="py-2">{match.opponent}</td>
                      <td className="py-2">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            match.result === 'win'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {match.result.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-2">{match.score}</td>
                      <td className="py-2">
                        {match.ratingChange ? (
                          <span
                            className={
                              match.ratingChange > 0 ? 'text-green-600' : 'text-red-600'
                            }
                          >
                            {match.ratingChange > 0 ? '+' : ''}
                            {match.ratingChange.toFixed(2)}
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No match history available</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}