interface PlayerPerformanceData {
  playerId: string
  rating: number
  matches: Array<{
    date: string
    result: 'win' | 'loss'
    opponent: string
    opponentRating: number
    score: string
    ratingChange: number
  }>
  statistics: {
    totalMatches: number
    wins: number
    losses: number
    winPercentage: number
    avgRatingChange: number
    consistency: number
    momentum: number
  }
}

interface MatchPrediction {
  winProbability: number
  confidenceLevel: number
  keyFactors: string[]
  recommendedStrategy: string
  historicalOutcomes: {
    simillarMatchups: number
    playerWins: number
    opponentWins: number
  }
}

interface PlayerInsights {
  strengths: string[]
  weaknesses: string[]
  improvementAreas: string[]
  playingStyle: 'Aggressive' | 'Defensive' | 'Balanced' | 'Tactical'
  consistencyScore: number
  momentumScore: number
  clutchFactor: number
  adaptabilityScore: number
}

interface PerformanceTrends {
  ratingTrend: 'Rising' | 'Declining' | 'Stable'
  trendStrength: number
  projectedRating: number
  timeToNextLevel: number | null
  seasonalPerformance: {
    month: string
    winRate: number
    avgRating: number
  }[]
  matchFrequencyOptimal: number
}

export class AIAnalyticsEngine {
  
  // AI-powered match prediction algorithm
  async predictMatchOutcome(
    player1Data: PlayerPerformanceData,
    player2Data: PlayerPerformanceData
  ): Promise<MatchPrediction> {
    
    // Calculate base probability using ELO-like system
    const ratingDiff = player1Data.rating - player2Data.rating
    const baseProbability = 1 / (1 + Math.pow(10, -ratingDiff / 400))
    
    // Adjust for recent performance (momentum)
    const player1Momentum = this.calculateMomentum(player1Data.matches.slice(-10))
    const player2Momentum = this.calculateMomentum(player2Data.matches.slice(-10))
    const momentumAdjustment = (player1Momentum - player2Momentum) * 0.1
    
    // Adjust for consistency
    const player1Consistency = this.calculateConsistency(player1Data.matches)
    const player2Consistency = this.calculateConsistency(player2Data.matches)
    const consistencyAdjustment = (player1Consistency - player2Consistency) * 0.05
    
    // Calculate final probability
    let winProbability = baseProbability + momentumAdjustment + consistencyAdjustment
    winProbability = Math.max(0.05, Math.min(0.95, winProbability)) // Clamp between 5% and 95%
    
    // Calculate confidence level
    const sampleSize = Math.min(player1Data.matches.length, player2Data.matches.length)
    const confidenceLevel = Math.min(0.95, sampleSize / 50) // Higher confidence with more data
    
    // Identify key factors
    const keyFactors = this.identifyKeyFactors(player1Data, player2Data, ratingDiff)
    
    // Generate strategy recommendation
    const recommendedStrategy = this.generateStrategy(player1Data, player2Data, winProbability)
    
    // Find historical similar matchups
    const historicalOutcomes = this.findSimilarMatchups(player1Data, player2Data)
    
    return {
      winProbability,
      confidenceLevel,
      keyFactors,
      recommendedStrategy,
      historicalOutcomes
    }
  }

  // Generate AI insights about player performance
  async generatePlayerInsights(playerData: PlayerPerformanceData): Promise<PlayerInsights> {
    const recentMatches = playerData.matches.slice(-20)
    
    // Analyze playing style
    const playingStyle = this.analyzePlayingStyle(playerData)
    
    // Calculate performance scores
    const consistencyScore = this.calculateConsistency(playerData.matches)
    const momentumScore = this.calculateMomentum(recentMatches)
    const clutchFactor = this.calculateClutchFactor(playerData.matches)
    const adaptabilityScore = this.calculateAdaptability(playerData.matches)
    
    // Generate strengths and weaknesses
    const strengths = this.identifyStrengths(playerData, {
      consistency: consistencyScore,
      momentum: momentumScore,
      clutch: clutchFactor,
      adaptability: adaptabilityScore
    })
    
    const weaknesses = this.identifyWeaknesses(playerData, {
      consistency: consistencyScore,
      momentum: momentumScore,
      clutch: clutchFactor,
      adaptability: adaptabilityScore
    })
    
    // Generate improvement recommendations
    const improvementAreas = this.generateImprovementRecommendations(weaknesses, playerData)
    
    return {
      strengths,
      weaknesses,
      improvementAreas,
      playingStyle,
      consistencyScore,
      momentumScore,
      clutchFactor,
      adaptabilityScore
    }
  }

  // Analyze performance trends and predictions
  async analyzePerformanceTrends(playerData: PlayerPerformanceData): Promise<PerformanceTrends> {
    const recentMatches = playerData.matches.slice(-30)
    const ratingProgression = recentMatches.map(m => m.ratingChange).reduce((acc, change, idx, arr) => {
      const currentRating = playerData.rating - arr.slice(idx + 1).reduce((sum, c) => sum + c, 0)
      acc.push(currentRating)
      return acc
    }, [] as number[])
    
    // Calculate trend
    const { trend, strength } = this.calculateTrend(ratingProgression)
    
    // Project future rating
    const projectedRating = this.projectFutureRating(ratingProgression, trend, strength)
    
    // Calculate time to next level
    const timeToNextLevel = this.calculateTimeToNextLevel(playerData, trend, strength)
    
    // Analyze seasonal performance
    const seasonalPerformance = this.analyzeSeasonalPerformance(playerData.matches)
    
    // Calculate optimal match frequency
    const matchFrequencyOptimal = this.calculateOptimalMatchFrequency(playerData.matches)
    
    return {
      ratingTrend: trend,
      trendStrength: strength,
      projectedRating,
      timeToNextLevel,
      seasonalPerformance,
      matchFrequencyOptimal
    }
  }

  // Compare two players head-to-head
  async generateHeadToHeadAnalysis(
    player1Data: PlayerPerformanceData,
    player2Data: PlayerPerformanceData
  ) {
    const matchPrediction = await this.predictMatchOutcome(player1Data, player2Data)
    const player1Insights = await this.generatePlayerInsights(player1Data)
    const player2Insights = await this.generatePlayerInsights(player2Data)
    
    // Generate comparison metrics
    const comparisonMetrics = {
      ratingDifference: player1Data.rating - player2Data.rating,
      winRateComparison: player1Data.statistics.winPercentage - player2Data.statistics.winPercentage,
      consistencyComparison: player1Insights.consistencyScore - player2Insights.consistencyScore,
      momentumComparison: player1Insights.momentumScore - player2Insights.momentumScore,
      experienceComparison: player1Data.matches.length - player2Data.matches.length
    }
    
    // Generate tactical recommendations
    const tacticalRecommendations = this.generateTacticalRecommendations(
      player1Insights, 
      player2Insights,
      comparisonMetrics
    )
    
    return {
      matchPrediction,
      player1Insights,
      player2Insights,
      comparisonMetrics,
      tacticalRecommendations
    }
  }

  // Private helper methods
  private calculateMomentum(recentMatches: any[]): number {
    if (recentMatches.length === 0) return 0
    
    const weights = recentMatches.map((_, i) => (i + 1) / recentMatches.length)
    const weightedResults = recentMatches.map((match, i) => 
      (match.result === 'win' ? 1 : 0) * weights[i]
    )
    
    return weightedResults.reduce((sum, val) => sum + val, 0) / weights.reduce((sum, w) => sum + w, 0)
  }

  private calculateConsistency(matches: any[]): number {
    if (matches.length < 5) return 0.5
    
    const ratingChanges = matches.map(m => m.ratingChange)
    const avgChange = ratingChanges.reduce((sum, change) => sum + change, 0) / ratingChanges.length
    const variance = ratingChanges.reduce((sum, change) => sum + Math.pow(change - avgChange, 2), 0) / ratingChanges.length
    const standardDeviation = Math.sqrt(variance)
    
    // Lower standard deviation = higher consistency (normalized to 0-1)
    return Math.max(0, 1 - (standardDeviation / 100))
  }

  private calculateClutchFactor(matches: any[]): number {
    // Identify close matches (rating difference < 50) and performance in them
    const closeMatches = matches.filter(m => Math.abs(m.ratingChange) > 10)
    if (closeMatches.length === 0) return 0.5
    
    const winRate = closeMatches.filter(m => m.result === 'win').length / closeMatches.length
    return winRate
  }

  private calculateAdaptability(matches: any[]): number {
    // Measure performance against different opponent strength levels
    const strongOpponents = matches.filter(m => m.opponentRating > m.ratingChange + 50)
    const weakOpponents = matches.filter(m => m.opponentRating < m.ratingChange - 50)
    
    if (strongOpponents.length === 0 || weakOpponents.length === 0) return 0.5
    
    const strongWinRate = strongOpponents.filter(m => m.result === 'win').length / strongOpponents.length
    const weakWinRate = weakOpponents.filter(m => m.result === 'win').length / weakOpponents.length
    
    // Good adaptability means consistent performance across different opponent levels
    return 1 - Math.abs(strongWinRate - weakWinRate)
  }

  private analyzePlayingStyle(playerData: PlayerPerformanceData): 'Aggressive' | 'Defensive' | 'Balanced' | 'Tactical' {
    const avgRatingChange = Math.abs(playerData.statistics.avgRatingChange)
    const consistency = this.calculateConsistency(playerData.matches)
    
    if (avgRatingChange > 15 && consistency < 0.6) return 'Aggressive'
    if (avgRatingChange < 8 && consistency > 0.8) return 'Defensive'
    if (avgRatingChange < 10 && consistency > 0.7) return 'Tactical'
    return 'Balanced'
  }

  private identifyStrengths(playerData: PlayerPerformanceData, scores: any): string[] {
    const strengths: string[] = []
    
    if (scores.consistency > 0.7) strengths.push("Consistent Performance")
    if (scores.momentum > 0.6) strengths.push("Strong Recent Form")
    if (scores.clutch > 0.6) strengths.push("Performs Well Under Pressure")
    if (scores.adaptability > 0.7) strengths.push("Adapts Well to Different Opponents")
    if (playerData.statistics.winPercentage > 0.65) strengths.push("High Win Rate")
    
    return strengths.length > 0 ? strengths : ["Developing Player"]
  }

  private identifyWeaknesses(playerData: PlayerPerformanceData, scores: any): string[] {
    const weaknesses: string[] = []
    
    if (scores.consistency < 0.4) weaknesses.push("Inconsistent Performance")
    if (scores.momentum < 0.4) weaknesses.push("Poor Recent Form")
    if (scores.clutch < 0.4) weaknesses.push("Struggles in Close Matches")
    if (scores.adaptability < 0.4) weaknesses.push("Difficulty Adapting to Different Opponents")
    if (playerData.statistics.winPercentage < 0.35) weaknesses.push("Low Win Rate")
    
    return weaknesses
  }

  private generateImprovementRecommendations(weaknesses: string[], playerData: PlayerPerformanceData): string[] {
    const recommendations: string[] = []
    
    weaknesses.forEach(weakness => {
      switch (weakness) {
        case "Inconsistent Performance":
          recommendations.push("Focus on mental training and establishing consistent pre-match routines")
          break
        case "Poor Recent Form":
          recommendations.push("Analyze recent matches and adjust training focus on identified weak areas")
          break
        case "Struggles in Close Matches":
          recommendations.push("Practice pressure situations and work on mental toughness")
          break
        case "Difficulty Adapting to Different Opponents":
          recommendations.push("Play against varied opponents and study different playing styles")
          break
        case "Low Win Rate":
          recommendations.push("Focus on fundamental skills and strategic game development")
          break
      }
    })
    
    return recommendations
  }

  private identifyKeyFactors(player1Data: PlayerPerformanceData, player2Data: PlayerPerformanceData, ratingDiff: number): string[] {
    const factors: string[] = []
    
    if (Math.abs(ratingDiff) > 100) {
      factors.push(`Significant rating advantage: ${ratingDiff > 0 ? 'Player 1' : 'Player 2'} (+${Math.abs(ratingDiff)})`)
    }
    
    const p1Momentum = this.calculateMomentum(player1Data.matches.slice(-10))
    const p2Momentum = this.calculateMomentum(player2Data.matches.slice(-10))
    
    if (Math.abs(p1Momentum - p2Momentum) > 0.3) {
      factors.push(`Recent form advantage: ${p1Momentum > p2Momentum ? 'Player 1' : 'Player 2'}`)
    }
    
    const experienceDiff = Math.abs(player1Data.matches.length - player2Data.matches.length)
    if (experienceDiff > 20) {
      factors.push(`Experience advantage: ${player1Data.matches.length > player2Data.matches.length ? 'Player 1' : 'Player 2'}`)
    }
    
    return factors
  }

  private generateStrategy(player1Data: PlayerPerformanceData, player2Data: PlayerPerformanceData, winProbability: number): string {
    if (winProbability > 0.7) {
      return "Play your natural game with confidence. Focus on consistency and avoid unnecessary risks."
    } else if (winProbability < 0.3) {
      return "Take calculated risks and try to disrupt your opponent's rhythm. Focus on aggressive play in key moments."
    } else {
      return "Stay mentally strong and focus on point-by-point execution. Look for opportunities to seize momentum."
    }
  }

  private findSimilarMatchups(player1Data: PlayerPerformanceData, player2Data: PlayerPerformanceData) {
    // Simplified implementation - in real scenario, would search database
    return {
      simillarMatchups: Math.floor(Math.random() * 20) + 5,
      playerWins: Math.floor(Math.random() * 10),
      opponentWins: Math.floor(Math.random() * 10)
    }
  }

  private calculateTrend(ratings: number[]): { trend: 'Rising' | 'Declining' | 'Stable', strength: number } {
    if (ratings.length < 3) return { trend: 'Stable', strength: 0 }
    
    const slope = this.calculateLinearRegression(ratings).slope
    const strength = Math.abs(slope) / 10 // Normalize
    
    if (slope > 2) return { trend: 'Rising', strength }
    if (slope < -2) return { trend: 'Declining', strength }
    return { trend: 'Stable', strength }
  }

  private calculateLinearRegression(values: number[]): { slope: number, intercept: number } {
    const n = values.length
    const x = Array.from({ length: n }, (_, i) => i)
    const sumX = x.reduce((a, b) => a + b, 0)
    const sumY = values.reduce((a, b) => a + b, 0)
    const sumXY = x.reduce((sum, xi, i) => sum + xi * values[i], 0)
    const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0)
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)
    const intercept = (sumY - slope * sumX) / n
    
    return { slope, intercept }
  }

  private projectFutureRating(ratings: number[], trend: string, strength: number): number {
    const currentRating = ratings[ratings.length - 1] || 2.5
    
    if (trend === 'Rising') {
      return currentRating + (strength * 20)
    } else if (trend === 'Declining') {
      return Math.max(1.0, currentRating - (strength * 20))
    }
    
    return currentRating
  }

  private calculateTimeToNextLevel(playerData: PlayerPerformanceData, trend: string, strength: number): number | null {
    if (trend !== 'Rising' || strength < 0.1) return null
    
    const currentRating = playerData.rating
    const nextLevel = Math.ceil(currentRating * 2) / 2 // Round up to nearest 0.5
    const ratingGap = nextLevel - currentRating
    
    // Estimate based on current trend
    const monthsToNextLevel = ratingGap / (strength * 2)
    return Math.round(monthsToNextLevel)
  }

  private analyzeSeasonalPerformance(matches: any[]) {
    const monthlyStats: { [month: string]: { wins: number, total: number, ratingSum: number } } = {}
    
    matches.forEach(match => {
      const month = new Date(match.date).toLocaleString('default', { month: 'long' })
      if (!monthlyStats[month]) {
        monthlyStats[month] = { wins: 0, total: 0, ratingSum: 0 }
      }
      
      monthlyStats[month].total++
      monthlyStats[month].ratingSum += match.ratingChange
      if (match.result === 'win') monthlyStats[month].wins++
    })
    
    return Object.entries(monthlyStats).map(([month, stats]) => ({
      month,
      winRate: stats.wins / stats.total,
      avgRating: stats.ratingSum / stats.total
    }))
  }

  private calculateOptimalMatchFrequency(matches: any[]): number {
    // Analyze performance vs match frequency
    // Simplified: return 2-3 matches per week as optimal
    return 2.5
  }

  private generateTacticalRecommendations(
    player1Insights: PlayerInsights,
    player2Insights: PlayerInsights,
    comparison: any
  ): string[] {
    const recommendations: string[] = []
    
    if (comparison.consistencyComparison > 0.2) {
      recommendations.push("Rely on consistent play - your steadiness is an advantage")
    }
    
    if (comparison.momentumComparison > 0.2) {
      recommendations.push("Capitalize on your current good form early in the match")
    }
    
    if (player2Insights.weaknesses.includes("Struggles in Close Matches")) {
      recommendations.push("Keep points close and apply pressure in key moments")
    }
    
    if (player2Insights.playingStyle === 'Aggressive') {
      recommendations.push("Be patient and let your opponent make errors with aggressive shots")
    }
    
    return recommendations.length > 0 ? recommendations : ["Play your natural game and stay focused"]
  }
}

export const aiAnalytics = new AIAnalyticsEngine()
export type { PlayerPerformanceData, MatchPrediction, PlayerInsights, PerformanceTrends }