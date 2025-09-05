'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

interface RatingData {
  date: string
  rating: number
  change?: number
}

interface MatchData {
  date: string
  result: 'win' | 'loss'
  opponent: string
  score: string
}

interface AnalyticsChartProps {
  ratingData: RatingData[]
  matchData: MatchData[]
  type: 'rating' | 'matches'
}

export default function AnalyticsChart({ ratingData, matchData, type }: AnalyticsChartProps) {
  if (type === 'rating') {
    const chartData = ratingData.map(item => ({
      date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      rating: item.rating,
      change: item.change || 0,
    }))

    return (
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Rating Progression</h3>
        <div className="h-80">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis 
                  domain={['dataMin - 0.5', 'dataMax + 0.5']}
                  tickFormatter={(value) => value.toFixed(1)}
                />
                <Tooltip 
                  formatter={(value: number) => [value.toFixed(2), 'Rating']}
                  labelFormatter={(label) => `Date: ${label}`}
                />
                <Line 
                  type="monotone" 
                  dataKey="rating" 
                  stroke="#2563eb" 
                  strokeWidth={2}
                  dot={{ fill: '#2563eb', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>No rating data available</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  const last30Days = matchData
    .filter(match => {
      const matchDate = new Date(match.date)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      return matchDate >= thirtyDaysAgo
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  const chartData = last30Days.reduce((acc: any[], match) => {
    const date = new Date(match.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    const existingEntry = acc.find(entry => entry.date === date)
    
    if (existingEntry) {
      if (match.result === 'win') {
        existingEntry.wins += 1
      } else {
        existingEntry.losses += 1
      }
    } else {
      acc.push({
        date,
        wins: match.result === 'win' ? 1 : 0,
        losses: match.result === 'loss' ? 1 : 0,
      })
    }
    
    return acc
  }, [])

  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Match Results (Last 30 Days)</h3>
      <div className="h-80">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="wins" fill="#10b981" name="Wins" />
              <Bar dataKey="losses" fill="#ef4444" name="Losses" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>No match data available for the last 30 days</p>
          </div>
        )}
      </div>
    </div>
  )
}