'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import DuprAccountCard from '@/components/DuprAccountCard'
import CreateDuprAccountModal from '@/components/CreateDuprAccountModal'
import { database, DuprAccount } from '@/lib/database'
import { duprApi, CreatePlayerRequest } from '@/lib/dupr-api'
import { Plus, ExternalLink, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [duprAccount, setDuprAccount] = useState<DuprAccount | null>(null)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
      return
    }

    if (user) {
      loadDuprAccount()
    }
  }, [user, authLoading, router])

  const loadDuprAccount = async () => {
    if (!user) return

    try {
      setLoading(true)
      const account = await database.getDuprAccount(user.id)
      setDuprAccount(account)
    } catch (err: any) {
      setError(err.message || 'Failed to load DUPR account')
    } finally {
      setLoading(false)
    }
  }

  const handleSyncAccount = async () => {
    if (!user || !duprAccount?.dupr_player_id) return

    try {
      setSyncing(true)
      setError('')

      const playerData = await duprApi.getPlayerById(duprAccount.dupr_player_id)
      if (playerData) {
        const updatedAccount = await database.syncPlayerData(user.id, duprAccount.dupr_player_id, playerData)
        setDuprAccount(updatedAccount)

        const analytics = await duprApi.getPlayerAnalytics(duprAccount.dupr_player_id)
        if (analytics.matches.length > 0) {
          const analyticsData = analytics.matches.map(match => ({
            dupr_account_id: updatedAccount.id,
            match_date: match.date,
            opponent_name: match.opponent,
            match_result: match.result as 'win' | 'loss',
            score: match.score,
            rating_change: match.ratingChange,
          }))
          await database.addPlayerAnalytics(analyticsData)
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to sync account data')
    } finally {
      setSyncing(false)
    }
  }

  const handleConnectExistingAccount = async () => {
    setShowCreateModal(true)
  }

  const handleCreateAccount = async (data: CreatePlayerRequest) => {
    if (!user) return

    try {
      const newPlayer = await duprApi.createPlayer(data)
      const duprAccountData = {
        user_id: user.id,
        dupr_player_id: newPlayer.id,
        player_name: newPlayer.name,
        email: newPlayer.email || data.email,
        latest_rating: newPlayer.rating,
        total_matches: newPlayer.totalMatches,
        wins: newPlayer.wins,
        losses: newPlayer.losses,
      }

      const account = await database.createDuprAccount(duprAccountData)
      setDuprAccount(account)
    } catch (err: any) {
      throw new Error(err.message || 'Failed to create DUPR account')
    }
  }

  const handleDeleteAccount = async () => {
    if (!user) return

    try {
      setError('')
      await database.deleteDuprAccount(user.id)
      setDuprAccount(null)
    } catch (err: any) {
      setError(err.message || 'Failed to delete DUPR account')
    }
  }

  if (authLoading || loading) {
    return (
      <Layout title="Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title="Dashboard">
      <div className="space-y-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 mr-2" />
            {error}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">DUPR Account</h2>
              {!duprAccount && (
                <button
                  onClick={handleConnectExistingAccount}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Connect Account</span>
                </button>
              )}
            </div>

            <DuprAccountCard
              account={duprAccount}
              onSync={handleSyncAccount}
              onDelete={handleDeleteAccount}
              isLoading={syncing}
            />
          </div>

          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  href="/search"
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <span className="text-gray-700">Search Players</span>
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                </Link>
                <Link
                  href="/analytics"
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <span className="text-gray-700">View Analytics</span>
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                </Link>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              {duprAccount ? (
                <div className="text-center text-gray-600 py-8">
                  <p>No recent activity to display.</p>
                  <p className="text-sm mt-2">Sync your account to see match history and analytics.</p>
                </div>
              ) : (
                <div className="text-center text-gray-600 py-8">
                  <p>Connect your DUPR account to see activity.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <CreateDuprAccountModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateAccount}
          isLoading={syncing}
        />
      </div>
    </Layout>
  )
}