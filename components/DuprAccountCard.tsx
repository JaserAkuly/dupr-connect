'use client'

import { useState } from 'react'
import { DuprAccount } from '@/lib/database'
import { User, Calendar, Trophy, TrendingUp, Trash2 } from 'lucide-react'
import { format } from 'date-fns'

interface DuprAccountCardProps {
  account: DuprAccount | null
  onSync: () => void
  onDelete: () => void
  isLoading: boolean
}

export default function DuprAccountCard({ account, onSync, onDelete, isLoading }: DuprAccountCardProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  if (!account) {
    return (
      <div className="card p-6">
        <div className="text-center">
          <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No DUPR Account Connected</h3>
          <p className="text-gray-600 mb-4">
            Connect your DUPR account to start tracking your analytics and performance.
          </p>
          <button
            onClick={onSync}
            disabled={isLoading}
            className="btn btn-primary disabled:opacity-50"
          >
            {isLoading ? 'Connecting...' : 'Connect DUPR Account'}
          </button>
        </div>
      </div>
    )
  }

  const winPercentage = account.total_matches 
    ? ((account.wins || 0) / account.total_matches * 100).toFixed(1)
    : '0.0'

  return (
    <div className="card p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{account.player_name}</h3>
            <p className="text-gray-600">{account.email}</p>
            {account.dupr_player_id && (
              <p className="text-sm text-gray-500">ID: {account.dupr_player_id}</p>
            )}
          </div>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={onSync}
            disabled={isLoading}
            className="btn btn-outline text-sm disabled:opacity-50"
          >
            {isLoading ? 'Syncing...' : 'Sync Data'}
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="text-red-600 hover:text-red-700 p-2"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div className="text-center">
          <div className="flex items-center justify-center mb-1">
            <Trophy className="w-4 h-4 text-yellow-600 mr-1" />
            <span className="text-2xl font-bold text-gray-900">
              {account.latest_rating?.toFixed(1) || '2.5'}
            </span>
          </div>
          <p className="text-sm text-gray-600">Current Rating</p>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center mb-1">
            <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
            <span className="text-2xl font-bold text-gray-900">
              {account.total_matches || 0}
            </span>
          </div>
          <p className="text-sm text-gray-600">Total Matches</p>
        </div>

        <div className="text-center">
          <span className="text-2xl font-bold text-green-600">
            {account.wins || 0}
          </span>
          <p className="text-sm text-gray-600">Wins</p>
        </div>

        <div className="text-center">
          <span className="text-2xl font-bold text-gray-900">
            {winPercentage}%
          </span>
          <p className="text-sm text-gray-600">Win Rate</p>
        </div>
      </div>

      <div className="flex items-center text-sm text-gray-600">
        <Calendar className="w-4 h-4 mr-1" />
        <span>Joined: {format(new Date(account.join_date), 'MMM d, yyyy')}</span>
        <span className="mx-2">•</span>
        <span>Last updated: {format(new Date(account.updated_at), 'MMM d, yyyy')}</span>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="card p-6 max-w-sm mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete DUPR Account</h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to remove this DUPR account? This will delete all associated analytics data.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  onDelete()
                  setShowDeleteConfirm(false)
                }}
                className="btn bg-red-600 text-white hover:bg-red-700 flex-1"
              >
                Delete
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="btn btn-outline flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}