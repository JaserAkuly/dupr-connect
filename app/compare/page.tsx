'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Layout from '@/components/Layout'
import HeadToHeadComparison from '@/components/HeadToHeadComparison'
import MatchSimulator from '@/components/MatchSimulator'
import { duprApi, DuprPlayer } from '@/lib/dupr-api'
import { aiAnalytics, PlayerPerformanceData } from '@/lib/ai-analytics'
import { Search, Users, Brain, Target, Plus, X } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/Tabs'

export default function ComparePage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [selectedPlayer1, setSelectedPlayer1] = useState<DuprPlayer | null>(null)
  const [selectedPlayer2, setSelectedPlayer2] = useState<DuprPlayer | null>(null)
  const [searchQuery1, setSearchQuery1] = useState('')
  const [searchQuery2, setSearchQuery2] = useState('')
  const [searchResults1, setSearchResults1] = useState<DuprPlayer[]>([])
  const [searchResults2, setSearchResults2] = useState<DuprPlayer[]>([])
  const [loading1, setLoading1] = useState(false)
  const [loading2, setLoading2] = useState(false)
  const [comparisonData, setComparisonData] = useState<any>(null)
  const [loadingComparison, setLoadingComparison] = useState(false)
  const [activeTab, setActiveTab] = useState('comparison')

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, authLoading, router])

  const searchPlayers1 = async (query: string) => {
    if (!query.trim()) {
      setSearchResults1([])
      return
    }

    try {
      setLoading1(true)
      const results = await duprApi.searchPlayers(query, 10)
      setSearchResults1(results.players)
    } catch (error) {
      console.error('Search error:', error)
      setSearchResults1([])
    } finally {
      setLoading1(false)
    }
  }

  const searchPlayers2 = async (query: string) => {
    if (!query.trim()) {
      setSearchResults2([])
      return
    }

    try {
      setLoading2(true)
      const results = await duprApi.searchPlayers(query, 10)
      setSearchResults2(results.players)
    } catch (error) {
      console.error('Search error:', error)
      setSearchResults2([])
    } finally {
      setLoading2(false)
    }
  }

  const generateComparison = async () => {
    if (!selectedPlayer1 || !selectedPlayer2) return

    try {
      setLoadingComparison(true)

      // Get detailed player data
      const [analytics1, analytics2] = await Promise.all([
        duprApi.getPlayerAnalytics(selectedPlayer1.id!),
        duprApi.getPlayerAnalytics(selectedPlayer2.id!)
      ])

      // Convert to PlayerPerformanceData format
      const player1Data: PlayerPerformanceData = {
        playerId: selectedPlayer1.id!,
        rating: selectedPlayer1.rating || 2.5,
        matches: analytics1.matches.map(m => ({
          date: m.date,
          result: m.result,
          opponent: m.opponent,
          opponentRating: (selectedPlayer1.rating || 2.5) + (Math.random() - 0.5) * 1,
          score: m.score,
          ratingChange: m.ratingChange || 0
        })),
        statistics: {
          totalMatches: analytics1.statistics.totalMatches,
          wins: analytics1.statistics.wins,
          losses: analytics1.statistics.losses,
          winPercentage: analytics1.statistics.winPercentage,
          avgRatingChange: 0.1,
          consistency: 0.7,
          momentum: 0.6
        }
      }

      const player2Data: PlayerPerformanceData = {
        playerId: selectedPlayer2.id!,
        rating: selectedPlayer2.rating || 2.5,
        matches: analytics2.matches.map(m => ({
          date: m.date,
          result: m.result,
          opponent: m.opponent,
          opponentRating: (selectedPlayer2.rating || 2.5) + (Math.random() - 0.5) * 1,
          score: m.score,
          ratingChange: m.ratingChange || 0
        })),
        statistics: {
          totalMatches: analytics2.statistics.totalMatches,
          wins: analytics2.statistics.wins,
          losses: analytics2.statistics.losses,
          winPercentage: analytics2.statistics.winPercentage,
          avgRatingChange: 0.1,
          consistency: 0.7,
          momentum: 0.6
        }
      }

      // Generate AI analysis
      const headToHeadAnalysis = await aiAnalytics.generateHeadToHeadAnalysis(player1Data, player2Data)

      setComparisonData({
        player1: {
          name: selectedPlayer1.name,
          rating: selectedPlayer1.rating || 2.5,
          insights: headToHeadAnalysis.player1Insights,
          winProbability: headToHeadAnalysis.matchPrediction.winProbability
        },
        player2: {
          name: selectedPlayer2.name,
          rating: selectedPlayer2.rating || 2.5,
          insights: headToHeadAnalysis.player2Insights,
          winProbability: 1 - headToHeadAnalysis.matchPrediction.winProbability
        },
        matchPrediction: headToHeadAnalysis.matchPrediction,
        comparisonMetrics: headToHeadAnalysis.comparisonMetrics,
        tacticalRecommendations: headToHeadAnalysis.tacticalRecommendations
      })

    } catch (error) {
      console.error('Comparison error:', error)
    } finally {
      setLoadingComparison(false)
    }
  }

  useEffect(() => {
    if (selectedPlayer1 && selectedPlayer2) {
      generateComparison()
    }
  }, [selectedPlayer1, selectedPlayer2])

  const PlayerSelector = ({ 
    player, 
    searchQuery, 
    searchResults, 
    loading, 
    onSearchChange, 
    onPlayerSelect,
    onClear,
    playerNumber 
  }: {
    player: DuprPlayer | null
    searchQuery: string
    searchResults: DuprPlayer[]
    loading: boolean
    onSearchChange: (query: string) => void
    onPlayerSelect: (player: DuprPlayer) => void
    onClear: () => void
    playerNumber: 1 | 2
  }) => (
    <div className="card p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
        <Users className="w-5 h-5 mr-2" />
        Select Player {playerNumber}
      </h3>

      {!player ? (
        <>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              className="input pl-10"
              placeholder="Search for a player..."
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value)
                playerNumber === 1 ? searchPlayers1(e.target.value) : searchPlayers2(e.target.value)
              }}
            />
          </div>

          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full"></div>
            </div>
          )}

          {searchResults.length > 0 && (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {searchResults.map((result, index) => (
                <motion.button
                  key={index}
                  className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                  onClick={() => onPlayerSelect(result)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div className="font-medium text-gray-900">{result.name}</div>
                  <div className="text-sm text-gray-600">
                    Rating: {result.rating?.toFixed(2) || 'N/A'} | Matches: {result.totalMatches || 0}
                  </div>
                  {result.location && (
                    <div className="text-xs text-gray-500">{result.location}</div>
                  )}
                </motion.button>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-bold text-gray-900 text-lg">{player.name}</h4>
              <p className="text-gray-600">Rating: {player.rating?.toFixed(2) || 'N/A'}</p>
              <p className="text-sm text-gray-500">{player.totalMatches || 0} matches played</p>
              {player.location && (
                <p className="text-sm text-gray-500">{player.location}</p>
              )}
            </div>
            <button
              onClick={onClear}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )

  if (authLoading) {
    return (
      <Layout title="Player Comparison">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title="Player Comparison & Match Simulation">
      <div className="space-y-8">
        {/* Hero Section */}
        <motion.div
          className="card-premium p-8 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Brain className="w-16 h-16 text-primary-600 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            AI-Powered Player Analysis
          </h2>
          <p className="text-gray-600 text-lg max-w-3xl mx-auto">
            Compare players head-to-head with advanced AI analytics, match predictions, 
            and strategic recommendations. Simulate matches to see potential outcomes.
          </p>
        </motion.div>

        {/* Player Selection */}
        <div className="grid md:grid-cols-2 gap-8">
          <PlayerSelector
            player={selectedPlayer1}
            searchQuery={searchQuery1}
            searchResults={searchResults1}
            loading={loading1}
            onSearchChange={setSearchQuery1}
            onPlayerSelect={setSelectedPlayer1}
            onClear={() => {
              setSelectedPlayer1(null)
              setSearchQuery1('')
              setSearchResults1([])
              setComparisonData(null)
            }}
            playerNumber={1}
          />

          <PlayerSelector
            player={selectedPlayer2}
            searchQuery={searchQuery2}
            searchResults={searchResults2}
            loading={loading2}
            onSearchChange={setSearchQuery2}
            onPlayerSelect={setSelectedPlayer2}
            onClear={() => {
              setSelectedPlayer2(null)
              setSearchQuery2('')
              setSearchResults2([])
              setComparisonData(null)
            }}
            playerNumber={2}
          />
        </div>

        {/* Loading Comparison */}
        {loadingComparison && (
          <motion.div
            className="card p-8 text-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Brain className="w-12 h-12 text-primary-600 mx-auto mb-4 animate-pulse" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Analyzing Players...</h3>
            <p className="text-gray-600">Our AI is processing player data and generating insights</p>
          </motion.div>
        )}

        {/* Comparison Results */}
        {comparisonData && !loadingComparison && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Tabs defaultValue="comparison" className="space-y-8">
              <div className="flex justify-center">
                <TabsList className="grid w-full max-w-md grid-cols-2 p-1 bg-gray-100 rounded-xl">
                  <TabsTrigger 
                    value="comparison"
                    className="px-6 py-3 text-sm font-medium rounded-lg transition-all data-[state=active]:bg-white data-[state=active]:text-primary-600 data-[state=active]:shadow-sm"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Head-to-Head
                  </TabsTrigger>
                  <TabsTrigger 
                    value="simulation"
                    className="px-6 py-3 text-sm font-medium rounded-lg transition-all data-[state=active]:bg-white data-[state=active]:text-primary-600 data-[state=active]:shadow-sm"
                  >
                    <Target className="w-4 h-4 mr-2" />
                    Match Simulator
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="comparison">
                <HeadToHeadComparison
                  player1={comparisonData.player1}
                  player2={comparisonData.player2}
                  matchPrediction={comparisonData.matchPrediction}
                  comparisonMetrics={comparisonData.comparisonMetrics}
                  tacticalRecommendations={comparisonData.tacticalRecommendations}
                />
              </TabsContent>

              <TabsContent value="simulation">
                <MatchSimulator
                  player1={comparisonData.player1}
                  player2={comparisonData.player2}
                  matchPrediction={comparisonData.matchPrediction}
                />
              </TabsContent>
            </Tabs>
          </motion.div>
        )}

        {/* CTA when no players selected */}
        {!selectedPlayer1 && !selectedPlayer2 && (
          <motion.div
            className="card p-12 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Plus className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Start Your Analysis
            </h3>
            <p className="text-gray-600 text-lg mb-6 max-w-2xl mx-auto">
              Select two players to begin an in-depth comparison. Our AI will analyze their 
              playing styles, strengths, weaknesses, and predict match outcomes.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-500">
              <div className="flex items-center">
                <Brain className="w-4 h-4 mr-2 text-primary-600" />
                AI-Powered Insights
              </div>
              <div className="flex items-center">
                <Target className="w-4 h-4 mr-2 text-green-600" />
                Match Simulation
              </div>
              <div className="flex items-center">
                <Users className="w-4 h-4 mr-2 text-blue-600" />
                Strategic Recommendations
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  )
}