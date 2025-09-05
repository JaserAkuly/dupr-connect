'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Play, RotateCcw, Zap, Target, Brain, Trophy, Users, Timer } from 'lucide-react'
import { useState, useEffect } from 'react'
import { MatchPrediction } from '@/lib/ai-analytics'
import CountUp from 'react-countup'

interface MatchSimulatorProps {
  player1: {
    name: string
    rating: number
    winProbability: number
  }
  player2: {
    name: string
    rating: number
    winProbability: number
  }
  matchPrediction: MatchPrediction
}

interface SimulationResult {
  winner: string
  score: string
  gameScores: string[]
  keyMoments: string[]
  matchDuration: number
  momentum: Array<{ point: number, player1: number, player2: number }>
}

export default function MatchSimulator({ player1, player2, matchPrediction }: MatchSimulatorProps) {
  const [isSimulating, setIsSimulating] = useState(false)
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null)
  const [simulationProgress, setSimulationProgress] = useState(0)

  const simulateMatch = async () => {
    setIsSimulating(true)
    setSimulationProgress(0)
    setSimulationResult(null)

    // Animate progress
    const progressInterval = setInterval(() => {
      setSimulationProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval)
          return 100
        }
        return prev + Math.random() * 15
      })
    }, 200)

    // Simulate match delay
    await new Promise(resolve => setTimeout(resolve, 3000))

    // Generate realistic simulation result
    const result = generateSimulationResult()
    setSimulationResult(result)
    setIsSimulating(false)
    setSimulationProgress(100)
  }

  const generateSimulationResult = (): SimulationResult => {
    const p1WinProb = matchPrediction.winProbability
    const winner = Math.random() < p1WinProb ? player1.name : player2.name
    
    // Generate game scores (best of 3 games to 11, win by 2)
    const gameScores = generateGameScores(winner === player1.name)
    const score = `${gameScores.filter(g => g.split('-')[0] > g.split('-')[1]).length}-${gameScores.filter(g => g.split('-')[0] < g.split('-')[1]).length}`
    
    // Generate key moments
    const keyMoments = generateKeyMoments(winner, gameScores)
    
    // Generate match duration (20-60 minutes)
    const matchDuration = Math.floor(Math.random() * 40) + 20
    
    // Generate momentum shifts
    const momentum = generateMomentumShifts()

    return {
      winner,
      score,
      gameScores,
      keyMoments,
      matchDuration,
      momentum
    }
  }

  const generateGameScores = (player1Wins: boolean): string[] => {
    const scores = []
    const gamesNeeded = 2 // Best of 3, first to 2
    let p1Games = 0
    let p2Games = 0
    
    while (p1Games < gamesNeeded && p2Games < gamesNeeded) {
      const gameWinner = Math.random() < (player1Wins ? 0.6 : 0.4)
      const winnerScore = Math.random() < 0.7 ? 11 : Math.floor(Math.random() * 5) + 12
      const loserScore = Math.random() < 0.8 ? Math.floor(Math.random() * 9) + 1 : Math.floor(Math.random() * 3) + 9
      
      if (gameWinner) {
        scores.push(`${winnerScore}-${loserScore}`)
        p1Games++
      } else {
        scores.push(`${loserScore}-${winnerScore}`)
        p2Games++
      }
    }
    
    return scores
  }

  const generateKeyMoments = (winner: string, gameScores: string[]): string[] => {
    const moments = [
      `${winner} started strong with early leads`,
      `Momentum shift at 7-5 in game ${Math.floor(Math.random() * gameScores.length) + 1}`,
      `Critical timeout called at crucial moment`,
      `${winner} showed excellent court coverage`,
      `Several long rallies tested both players' endurance`,
      `${winner} executed winning strategy effectively`
    ]
    
    return moments.slice(0, Math.floor(Math.random() * 3) + 3)
  }

  const generateMomentumShifts = () => {
    const points = []
    let p1Momentum = 50
    let p2Momentum = 50
    
    for (let i = 0; i <= 100; i += 5) {
      const shift = (Math.random() - 0.5) * 20
      p1Momentum = Math.max(0, Math.min(100, p1Momentum + shift))
      p2Momentum = 100 - p1Momentum
      
      points.push({
        point: i,
        player1: p1Momentum,
        player2: p2Momentum
      })
    }
    
    return points
  }

  const resetSimulation = () => {
    setSimulationResult(null)
    setSimulationProgress(0)
    setIsSimulating(false)
  }

  return (
    <motion.div
      className="space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="card-premium p-8 text-center">
        <div className="flex items-center justify-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-green-500 to-blue-500 p-4 mr-4">
            <Target className="w-full h-full text-white" />
          </div>
          <div>
            <h3 className="text-3xl font-bold text-gray-900">AI Match Simulator</h3>
            <p className="text-gray-600">Real-time match prediction and analysis</p>
          </div>
        </div>

        {/* Players */}
        <div className="flex items-center justify-center space-x-12 mb-8">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600 mb-2">{player1.name}</div>
            <div className="text-lg text-gray-600">{player1.rating.toFixed(2)} DUPR</div>
            <div className="text-sm text-blue-500 font-medium">
              {(matchPrediction.winProbability * 100).toFixed(1)}% Win Probability
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <Users className="w-8 h-8 text-gray-400" />
            <span className="text-3xl font-bold text-gray-400">VS</span>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600 mb-2">{player2.name}</div>
            <div className="text-lg text-gray-600">{player2.rating.toFixed(2)} DUPR</div>
            <div className="text-sm text-red-500 font-medium">
              {((1 - matchPrediction.winProbability) * 100).toFixed(1)}% Win Probability
            </div>
          </div>
        </div>

        {/* Simulation Controls */}
        <div className="flex justify-center space-x-4">
          <motion.button
            onClick={simulateMatch}
            disabled={isSimulating}
            className="btn btn-primary px-8 py-4 text-lg font-semibold disabled:opacity-50"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isSimulating ? (
              <>
                <Brain className="w-5 h-5 mr-2 animate-pulse" />
                Simulating...
              </>
            ) : (
              <>
                <Play className="w-5 h-5 mr-2" />
                Simulate Match
              </>
            )}
          </motion.button>
          
          {simulationResult && (
            <motion.button
              onClick={resetSimulation}
              className="btn btn-secondary px-8 py-4 text-lg font-semibold"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Reset
            </motion.button>
          )}
        </div>
      </div>

      {/* Simulation Progress */}
      <AnimatePresence>
        {isSimulating && (
          <motion.div
            className="card p-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="text-center mb-6">
              <Brain className="w-12 h-12 text-primary-600 mx-auto mb-4 animate-pulse" />
              <h4 className="text-xl font-bold text-gray-900 mb-2">AI Processing Match Simulation</h4>
              <p className="text-gray-600">Analyzing player data and predicting match outcomes...</p>
            </div>
            
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Progress</span>
                <span>{Math.round(simulationProgress)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <motion.div
                  className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full"
                  initial={{ width: '0%' }}
                  animate={{ width: `${simulationProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
            
            <div className="text-center">
              <div className="inline-flex items-center space-x-2 text-sm text-gray-600">
                <Zap className="w-4 h-4" />
                <span>Processing {Math.floor(simulationProgress / 20 + 1)} of 5 analysis phases</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Simulation Results */}
      <AnimatePresence>
        {simulationResult && (
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ staggerChildren: 0.1 }}
          >
            {/* Winner Announcement */}
            <motion.div 
              className="card-premium p-8 text-center glow-border"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-4xl font-bold text-gray-900 mb-2">Match Winner</h3>
              <div className="text-6xl font-bold gradient-text mb-4">{simulationResult.winner}</div>
              <div className="text-2xl font-semibold text-gray-700 mb-4">
                Final Score: {simulationResult.score}
              </div>
              <div className="flex justify-center items-center space-x-4 text-gray-600">
                <div className="flex items-center">
                  <Timer className="w-4 h-4 mr-2" />
                  <span>{simulationResult.matchDuration} minutes</span>
                </div>
              </div>
            </motion.div>

            {/* Game Scores */}
            <motion.div className="card p-8">
              <h4 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <Target className="w-6 h-6 mr-3 text-blue-500" />
                Game-by-Game Breakdown
              </h4>
              
              <div className="grid md:grid-cols-3 gap-4">
                {simulationResult.gameScores.map((score, index) => (
                  <motion.div
                    key={index}
                    className="p-4 bg-gray-50 rounded-xl text-center"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="text-sm font-medium text-gray-600 mb-2">Game {index + 1}</div>
                    <div className="text-2xl font-bold text-gray-900">{score}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Key Moments */}
            <motion.div className="card p-8">
              <h4 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <Zap className="w-6 h-6 mr-3 text-yellow-500" />
                Key Match Moments
              </h4>
              
              <div className="space-y-4">
                {simulationResult.keyMoments.map((moment, index) => (
                  <motion.div
                    key={index}
                    className="flex items-start p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 mr-4 flex-shrink-0"></div>
                    <span className="text-yellow-800 font-medium">{moment}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Momentum Chart */}
            <motion.div className="card p-8">
              <h4 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <TrendingUp className="w-6 h-6 mr-3 text-green-500" />
                Match Momentum
              </h4>
              
              <div className="relative h-64 bg-gray-50 rounded-xl p-4">
                <svg className="w-full h-full">
                  <defs>
                    <linearGradient id="momentumGradient1" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="rgba(59, 130, 246, 0.3)" />
                      <stop offset="100%" stopColor="rgba(59, 130, 246, 0.1)" />
                    </linearGradient>
                    <linearGradient id="momentumGradient2" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="rgba(239, 68, 68, 0.3)" />
                      <stop offset="100%" stopColor="rgba(239, 68, 68, 0.1)" />
                    </linearGradient>
                  </defs>
                  
                  <motion.path
                    d={`M 0 ${256 - (simulationResult.momentum[0].player1 / 100) * 192} ${simulationResult.momentum.map((point, index) => 
                      `L ${(index / (simulationResult.momentum.length - 1)) * 100}% ${256 - (point.player1 / 100) * 192}`
                    ).join(' ')}`}
                    stroke="#3b82f6"
                    strokeWidth="3"
                    fill="url(#momentumGradient1)"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2, delay: 0.5 }}
                  />
                  
                  <motion.path
                    d={`M 0 ${256 - (simulationResult.momentum[0].player2 / 100) * 192} ${simulationResult.momentum.map((point, index) => 
                      `L ${(index / (simulationResult.momentum.length - 1)) * 100}% ${256 - (point.player2 / 100) * 192}`
                    ).join(' ')}`}
                    stroke="#ef4444"
                    strokeWidth="3"
                    fill="url(#momentumGradient2)"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2, delay: 0.7 }}
                  />
                </svg>
                
                <div className="absolute top-4 left-4 space-y-2">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                    <span className="text-sm font-medium text-blue-600">{player1.name}</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                    <span className="text-sm font-medium text-red-600">{player2.name}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}