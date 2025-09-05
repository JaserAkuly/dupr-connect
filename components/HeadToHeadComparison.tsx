'use client'

import { motion } from 'framer-motion'
import { Users, Trophy, Target, Zap, Brain, TrendingUp, AlertTriangle } from 'lucide-react'
import { MatchPrediction, PlayerInsights } from '@/lib/ai-analytics'
import CountUp from 'react-countup'

interface HeadToHeadComparisonProps {
  player1: {
    name: string
    rating: number
    insights: PlayerInsights
  }
  player2: {
    name: string
    rating: number
    insights: PlayerInsights
  }
  matchPrediction: MatchPrediction
  comparisonMetrics: any
  tacticalRecommendations: string[]
}

export default function HeadToHeadComparison({ 
  player1, 
  player2, 
  matchPrediction, 
  comparisonMetrics,
  tacticalRecommendations 
}: HeadToHeadComparisonProps) {
  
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

  const ComparisonBar = ({ 
    player1Value, 
    player2Value, 
    label, 
    format = (val: number) => val.toFixed(2),
    color1 = 'bg-blue-500',
    color2 = 'bg-red-500'
  }: {
    player1Value: number
    player2Value: number
    label: string
    format?: (val: number) => string
    color1?: string
    color2?: string
  }) => {
    const max = Math.max(Math.abs(player1Value), Math.abs(player2Value))
    const p1Width = max === 0 ? 50 : (Math.abs(player1Value) / max) * 50
    const p2Width = max === 0 ? 50 : (Math.abs(player2Value) / max) * 50
    
    return (
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">{label}</span>
        </div>
        
        <div className="flex items-center">
          <div className="flex-1 text-right pr-4">
            <span className="text-sm font-semibold text-blue-700">{format(player1Value)}</span>
          </div>
          
          <div className="flex-1 flex items-center">
            <div className="flex-1 flex justify-end mr-1">
              <motion.div 
                className={`h-4 ${color1} rounded-l`}
                initial={{ width: 0 }}
                animate={{ width: `${p1Width}%` }}
                transition={{ duration: 1, delay: 0.5 }}
              />
            </div>
            <div className="w-px bg-gray-300 h-6"></div>
            <div className="flex-1 flex ml-1">
              <motion.div 
                className={`h-4 ${color2} rounded-r`}
                initial={{ width: 0 }}
                animate={{ width: `${p2Width}%` }}
                transition={{ duration: 1, delay: 0.5 }}
              />
            </div>
          </div>
          
          <div className="flex-1 text-left pl-4">
            <span className="text-sm font-semibold text-red-700">{format(player2Value)}</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="text-center">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">Head-to-Head Analysis</h2>
        <div className="flex items-center justify-center space-x-8">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{player1.name}</div>
            <div className="text-lg text-gray-600">{player1.rating.toFixed(2)} DUPR</div>
          </div>
          <div className="flex items-center space-x-2">
            <Users className="w-8 h-8 text-gray-400" />
            <span className="text-2xl font-bold text-gray-400">VS</span>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{player2.name}</div>
            <div className="text-lg text-gray-600">{player2.rating.toFixed(2)} DUPR</div>
          </div>
        </div>
      </motion.div>

      {/* Match Prediction */}
      <motion.div variants={itemVariants} className="card-premium p-8 text-center">
        <div className="flex items-center justify-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-green-500 to-blue-500 p-4 mr-4">
            <Brain className="w-full h-full text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">AI Match Prediction</h3>
            <p className="text-gray-600">Based on comprehensive data analysis</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <div className="text-center">
            <div className="text-4xl font-bold text-green-600 mb-2">
              <CountUp end={matchPrediction.winProbability * 100} duration={2} suffix="%" decimals={1} />
            </div>
            <p className="text-gray-700 font-medium">Win Probability</p>
            <p className="text-sm text-gray-500">for {player1.name}</p>
          </div>
          
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600 mb-2">
              <CountUp end={matchPrediction.confidenceLevel * 100} duration={2} suffix="%" decimals={0} />
            </div>
            <p className="text-gray-700 font-medium">Confidence Level</p>
            <p className="text-sm text-gray-500">in prediction</p>
          </div>
          
          <div className="text-center">
            <div className="text-4xl font-bold text-purple-600 mb-2">
              {matchPrediction.historicalOutcomes.simillarMatchups}
            </div>
            <p className="text-gray-700 font-medium">Similar Matchups</p>
            <p className="text-sm text-gray-500">in database</p>
          </div>
        </div>

        {/* Win Probability Visualization */}
        <div className="mb-6">
          <div className="flex items-center mb-4">
            <div className="flex-1 text-right pr-4">
              <span className="font-semibold text-blue-600">{player1.name}</span>
            </div>
            <div className="flex-1 text-left pl-4">
              <span className="font-semibold text-red-600">{player2.name}</span>
            </div>
          </div>
          
          <div className="relative bg-gray-200 rounded-full h-6">
            <motion.div 
              className="absolute top-0 left-0 h-6 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
              initial={{ width: '50%' }}
              animate={{ width: `${matchPrediction.winProbability * 100}%` }}
              transition={{ duration: 2, ease: "easeOut" }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white font-bold text-sm">
                {(matchPrediction.winProbability * 100).toFixed(1)}% - {((1 - matchPrediction.winProbability) * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Detailed Comparison */}
      <div className="grid lg:grid-cols-2 gap-8">
        <motion.div variants={itemVariants} className="card p-8">
          <h4 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <Trophy className="w-6 h-6 mr-3 text-orange-500" />
            Performance Metrics
          </h4>
          
          <ComparisonBar
            player1Value={player1.rating}
            player2Value={player2.rating}
            label="DUPR Rating"
            format={(val) => val.toFixed(2)}
          />
          
          <ComparisonBar
            player1Value={player1.insights.consistencyScore * 100}
            player2Value={player2.insights.consistencyScore * 100}
            label="Consistency Score"
            format={(val) => `${val.toFixed(0)}%`}
          />
          
          <ComparisonBar
            player1Value={player1.insights.momentumScore * 100}
            player2Value={player2.insights.momentumScore * 100}
            label="Current Momentum"
            format={(val) => `${val.toFixed(0)}%`}
          />
          
          <ComparisonBar
            player1Value={player1.insights.clutchFactor * 100}
            player2Value={player2.insights.clutchFactor * 100}
            label="Clutch Factor"
            format={(val) => `${val.toFixed(0)}%`}
          />
          
          <ComparisonBar
            player1Value={player1.insights.adaptabilityScore * 100}
            player2Value={player2.insights.adaptabilityScore * 100}
            label="Adaptability"
            format={(val) => `${val.toFixed(0)}%`}
          />
        </motion.div>

        <motion.div variants={itemVariants} className="card p-8">
          <h4 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <Target className="w-6 h-6 mr-3 text-blue-500" />
            Playing Style Analysis
          </h4>
          
          <div className="space-y-6">
            <div className="p-4 bg-blue-50 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium text-blue-700">{player1.name}</span>
                <span className="px-3 py-1 bg-blue-200 text-blue-800 rounded-full text-sm font-semibold">
                  {player1.insights.playingStyle}
                </span>
              </div>
              <div className="text-sm text-blue-600 space-y-1">
                <div><strong>Strengths:</strong> {player1.insights.strengths.slice(0, 2).join(', ')}</div>
                {player1.insights.weaknesses.length > 0 && (
                  <div><strong>Focus Areas:</strong> {player1.insights.weaknesses.slice(0, 1).join(', ')}</div>
                )}
              </div>
            </div>

            <div className="p-4 bg-red-50 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium text-red-700">{player2.name}</span>
                <span className="px-3 py-1 bg-red-200 text-red-800 rounded-full text-sm font-semibold">
                  {player2.insights.playingStyle}
                </span>
              </div>
              <div className="text-sm text-red-600 space-y-1">
                <div><strong>Strengths:</strong> {player2.insights.strengths.slice(0, 2).join(', ')}</div>
                {player2.insights.weaknesses.length > 0 && (
                  <div><strong>Focus Areas:</strong> {player2.insights.weaknesses.slice(0, 1).join(', ')}</div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Key Factors */}
      <motion.div variants={itemVariants} className="card p-8">
        <h4 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
          <Zap className="w-6 h-6 mr-3 text-yellow-500" />
          Key Match Factors
        </h4>
        
        <div className="grid md:grid-cols-2 gap-6">
          {matchPrediction.keyFactors.map((factor, index) => (
            <motion.div
              key={index}
              className="flex items-center p-4 bg-yellow-50 rounded-xl border border-yellow-200"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <AlertTriangle className="w-5 h-5 text-yellow-600 mr-3 flex-shrink-0" />
              <span className="text-yellow-800 font-medium text-sm">{factor}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Strategy Recommendations */}
      <motion.div variants={itemVariants} className="card p-8">
        <h4 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
          <Brain className="w-6 h-6 mr-3 text-purple-500" />
          Strategic Recommendations
        </h4>
        
        <div className="grid md:grid-cols-2 gap-8">
          <div className="p-6 bg-blue-50 rounded-xl border border-blue-200">
            <h5 className="font-semibold text-blue-800 mb-4">Match Strategy for {player1.name}</h5>
            <p className="text-blue-700 text-sm mb-4">{matchPrediction.recommendedStrategy}</p>
            <div className="space-y-2">
              {tacticalRecommendations.slice(0, Math.ceil(tacticalRecommendations.length / 2)).map((rec, index) => (
                <div key={index} className="flex items-start">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-blue-800 text-sm">{rec}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 bg-red-50 rounded-xl border border-red-200">
            <h5 className="font-semibold text-red-800 mb-4">Counter-Strategy for {player2.name}</h5>
            <p className="text-red-700 text-sm mb-4">
              {matchPrediction.winProbability > 0.5 
                ? "Focus on disrupting opponent's rhythm and capitalizing on opportunities."
                : "Stick to strengths and maintain consistent pressure throughout the match."
              }
            </p>
            <div className="space-y-2">
              {tacticalRecommendations.slice(Math.ceil(tacticalRecommendations.length / 2)).map((rec, index) => (
                <div key={index} className="flex items-start">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-red-800 text-sm">{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Historical Data */}
      <motion.div variants={itemVariants} className="card p-8">
        <h4 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
          <TrendingUp className="w-6 h-6 mr-3 text-green-500" />
          Historical Matchup Data
        </h4>
        
        <div className="text-center">
          <div className="inline-flex items-center space-x-8 p-6 bg-gray-50 rounded-xl">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {matchPrediction.historicalOutcomes.playerWins}
              </div>
              <div className="text-sm text-gray-600">Similar Wins</div>
            </div>
            <div className="text-gray-400">-</div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {matchPrediction.historicalOutcomes.opponentWins}
              </div>
              <div className="text-sm text-gray-600">Similar Losses</div>
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-4">
            Based on {matchPrediction.historicalOutcomes.simillarMatchups} similar matchups in our database
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}