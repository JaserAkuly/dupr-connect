'use client'

import { motion } from 'framer-motion'
import { Brain, TrendingUp, Target, Lightbulb, Award, AlertCircle } from 'lucide-react'
import { PlayerInsights, PerformanceTrends } from '@/lib/ai-analytics'
import CountUp from 'react-countup'

interface AIInsightsPanelProps {
  insights: PlayerInsights
  trends: PerformanceTrends
  playerName: string
}

export default function AIInsightsPanel({ insights, trends, playerName }: AIInsightsPanelProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 }
    }
  }

  const getPlayingStyleColor = (style: string) => {
    switch (style) {
      case 'Aggressive': return 'text-red-600 bg-red-50'
      case 'Defensive': return 'text-blue-600 bg-blue-50'
      case 'Tactical': return 'text-purple-600 bg-purple-50'
      default: return 'text-green-600 bg-green-50'
    }
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'Rising': return 'text-green-600'
      case 'Declining': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'Rising': return '📈'
      case 'Declining': return '📉'
      default: return '➡️'
    }
  }

  return (
    <motion.div
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* AI Overview Card */}
      <motion.div variants={itemVariants} className="card-premium p-8">
        <div className="flex items-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 p-3 mr-4">
            <Brain className="w-full h-full text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">AI Performance Analysis</h3>
            <p className="text-gray-600">Powered by machine learning insights</p>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600 mb-2">
              <CountUp end={insights.consistencyScore * 100} duration={2} suffix="%" decimals={1} />
            </div>
            <p className="text-sm text-gray-600 font-medium">Consistency Score</p>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              <CountUp end={insights.momentumScore * 100} duration={2} suffix="%" decimals={1} />
            </div>
            <p className="text-sm text-gray-600 font-medium">Current Momentum</p>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">
              <CountUp end={insights.clutchFactor * 100} duration={2} suffix="%" decimals={1} />
            </div>
            <p className="text-sm text-gray-600 font-medium">Clutch Factor</p>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              <CountUp end={insights.adaptabilityScore * 100} duration={2} suffix="%" decimals={1} />
            </div>
            <p className="text-sm text-gray-600 font-medium">Adaptability</p>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-gray-700 font-medium">Playing Style:</span>
            <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getPlayingStyleColor(insights.playingStyle)}`}>
              {insights.playingStyle}
            </span>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Strengths & Weaknesses */}
        <motion.div variants={itemVariants} className="card p-8">
          <h4 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <Award className="w-6 h-6 mr-3 text-green-500" />
            Strengths & Areas to Improve
          </h4>
          
          <div className="space-y-6">
            <div>
              <h5 className="font-semibold text-green-700 mb-3 flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                Key Strengths
              </h5>
              <div className="space-y-2">
                {insights.strengths.map((strength, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center p-3 bg-green-50 rounded-lg"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-3"></div>
                    <span className="text-green-800 text-sm font-medium">{strength}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {insights.weaknesses.length > 0 && (
              <div>
                <h5 className="font-semibold text-orange-700 mb-3 flex items-center">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                  Areas to Improve
                </h5>
                <div className="space-y-2">
                  {insights.weaknesses.map((weakness, index) => (
                    <motion.div
                      key={index}
                      className="flex items-center p-3 bg-orange-50 rounded-lg"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: (insights.strengths.length + index) * 0.1 }}
                    >
                      <AlertCircle className="w-4 h-4 text-orange-500 mr-3" />
                      <span className="text-orange-800 text-sm font-medium">{weakness}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Performance Trends */}
        <motion.div variants={itemVariants} className="card p-8">
          <h4 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <TrendingUp className="w-6 h-6 mr-3 text-blue-500" />
            Performance Trends
          </h4>
          
          <div className="space-y-6">
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-700">Current Trend</span>
                <span className="text-2xl">{getTrendIcon(trends.ratingTrend)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`font-bold text-lg ${getTrendColor(trends.ratingTrend)}`}>
                  {trends.ratingTrend}
                </span>
                <span className="text-sm text-gray-600">
                  Strength: {(trends.trendStrength * 100).toFixed(0)}%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-xl">
                <div className="text-2xl font-bold text-blue-600 mb-1">
                  <CountUp end={trends.projectedRating} duration={2} decimals={2} />
                </div>
                <p className="text-sm text-blue-700 font-medium">Projected Rating</p>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-xl">
                <div className="text-2xl font-bold text-green-600 mb-1">
                  {trends.timeToNextLevel ? (
                    <><CountUp end={trends.timeToNextLevel} duration={2} />mo</>
                  ) : (
                    '--'
                  )}
                </div>
                <p className="text-sm text-green-700 font-medium">To Next Level</p>
              </div>
            </div>

            <div className="p-4 bg-purple-50 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="font-medium text-purple-700">Optimal Match Frequency</span>
                <span className="font-bold text-purple-600">
                  <CountUp end={trends.matchFrequencyOptimal} duration={2} decimals={1} /> / week
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* AI Recommendations */}
      <motion.div variants={itemVariants} className="card p-8">
        <h4 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
          <Lightbulb className="w-6 h-6 mr-3 text-yellow-500" />
          AI-Generated Recommendations
        </h4>
        
        <div className="grid md:grid-cols-2 gap-6">
          {insights.improvementAreas.map((area, index) => (
            <motion.div
              key={index}
              className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200/50"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="flex items-start">
                <Target className="w-5 h-5 text-blue-500 mt-1 mr-3 flex-shrink-0" />
                <p className="text-blue-800 text-sm font-medium leading-relaxed">{area}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Seasonal Performance */}
      {trends.seasonalPerformance.length > 0 && (
        <motion.div variants={itemVariants} className="card p-8">
          <h4 className="text-xl font-bold text-gray-900 mb-6">Seasonal Performance Patterns</h4>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {trends.seasonalPerformance.map((month, index) => (
              <motion.div
                key={month.month}
                className="text-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="text-sm font-medium text-gray-600 mb-2">{month.month.slice(0, 3)}</div>
                <div className="text-lg font-bold text-gray-900 mb-1">
                  {(month.winRate * 100).toFixed(0)}%
                </div>
                <div className="text-xs text-gray-500">Win Rate</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}