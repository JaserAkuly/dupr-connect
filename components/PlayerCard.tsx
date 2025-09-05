'use client'

import { DuprPlayer } from '@/lib/dupr-api'
import { User, Trophy, Target, TrendingUp } from 'lucide-react'

interface PlayerCardProps {
  player: DuprPlayer
  onViewAnalytics?: () => void
}

export default function PlayerCard({ player, onViewAnalytics }: PlayerCardProps) {
  const winPercentage = player.winPercentage || 
    (player.totalMatches && player.wins 
      ? (player.wins / player.totalMatches * 100) 
      : 0)

  return (
    <div className="card p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{player.name}</h3>
            {player.email && (
              <p className="text-gray-600">{player.email}</p>
            )}
            {player.location && (
              <p className="text-sm text-gray-500">{player.location}</p>
            )}
          </div>
        </div>
        
        {onViewAnalytics && (
          <button
            onClick={onViewAnalytics}
            className="btn btn-outline text-sm"
          >
            View Analytics
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center">
          <div className="flex items-center justify-center mb-1">
            <Trophy className="w-4 h-4 text-yellow-600 mr-1" />
            <span className="text-xl font-bold text-gray-900">
              {player.rating?.toFixed(1) || '2.5'}
            </span>
          </div>
          <p className="text-sm text-gray-600">Rating</p>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center mb-1">
            <Target className="w-4 h-4 text-blue-600 mr-1" />
            <span className="text-xl font-bold text-gray-900">
              {player.totalMatches || 0}
            </span>
          </div>
          <p className="text-sm text-gray-600">Matches</p>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center mb-1">
            <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
            <span className="text-xl font-bold text-green-600">
              {player.wins || 0}
            </span>
          </div>
          <p className="text-sm text-gray-600">Wins</p>
        </div>

        <div className="text-center">
          <span className="text-xl font-bold text-gray-900">
            {winPercentage.toFixed(1)}%
          </span>
          <p className="text-sm text-gray-600">Win Rate</p>
        </div>
      </div>

      {player.id && (
        <div className="mt-4 pt-4 border-t text-xs text-gray-500">
          Player ID: {player.id}
        </div>
      )}
    </div>
  )
}