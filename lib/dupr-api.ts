interface DuprConfig {
  clientKey: string
  clientSecret: string
  baseUrl: string
}

interface DuprAuthResponse {
  access_token: string
  token_type: string
  expires_in: number
}

interface DuprPlayer {
  id: string
  name: string
  email?: string
  rating?: number
  location?: string
  totalMatches?: number
  wins?: number
  losses?: number
  winPercentage?: number
}

interface DuprPlayerSearch {
  players: DuprPlayer[]
  totalResults: number
}

interface DuprPlayerAnalytics {
  playerId: string
  matches: DuprMatch[]
  ratings: DuprRating[]
  statistics: DuprStatistics
}

interface DuprMatch {
  id: string
  date: string
  opponent: string
  result: 'win' | 'loss'
  score: string
  ratingChange?: number
}

interface DuprRating {
  date: string
  rating: number
  change?: number
}

interface DuprStatistics {
  totalMatches: number
  wins: number
  losses: number
  winPercentage: number
  currentRating: number
  highestRating: number
  lowestRating: number
}

interface CreatePlayerRequest {
  firstName: string
  lastName: string
  email: string
  birthDate?: string
  location?: string
}

class DuprApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message)
    this.name = 'DuprApiError'
  }
}

export class DuprApiService {
  private config: DuprConfig
  private accessToken: string | null = null
  private tokenExpiry: number | null = null

  constructor() {
    this.config = {
      clientKey: process.env.DUPR_CLIENT_KEY || 'test-ck-3728fe83-be11-4e94-f996-4749c16445cf',
      clientSecret: process.env.DUPR_CLIENT_SECRET || 'test-cs-2b45e81219694a55f95aa62c34f04969',
      baseUrl: process.env.DUPR_BASE_URL || 'https://uat.mydupr.com/api'
    }
  }

  private encodeCredentials(): string {
    const credentials = `${this.config.clientKey}:${this.config.clientSecret}`
    return btoa(credentials)
  }

  private async authenticate(): Promise<string> {
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken
    }

    try {
      const response = await fetch(`${this.config.baseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-authorization': this.encodeCredentials(),
        }
      })

      if (!response.ok) {
        throw new DuprApiError(`Authentication failed: ${response.statusText}`, response.status)
      }

      const data: DuprAuthResponse = await response.json()
      this.accessToken = data.access_token
      this.tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000

      return this.accessToken
    } catch (error) {
      if (error instanceof DuprApiError) throw error
      throw new DuprApiError('Failed to authenticate with DUPR API')
    }
  }

  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = await this.authenticate()

    const response = await fetch(`${this.config.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new DuprApiError(
        `API request failed: ${response.statusText}. ${errorText}`,
        response.status
      )
    }

    return response.json()
  }

  async createPlayer(playerData: CreatePlayerRequest): Promise<DuprPlayer> {
    try {
      const response = await this.makeRequest<DuprPlayer>('/players', {
        method: 'POST',
        body: JSON.stringify({
          firstName: playerData.firstName,
          lastName: playerData.lastName,
          email: playerData.email,
          dateOfBirth: playerData.birthDate,
          location: playerData.location,
        }),
      })

      return {
        id: response.id,
        name: `${playerData.firstName} ${playerData.lastName}`,
        email: playerData.email,
        location: playerData.location,
        rating: response.rating || 2.5,
        totalMatches: 0,
        wins: 0,
        losses: 0,
        winPercentage: 0,
      }
    } catch (error) {
      if (error instanceof DuprApiError) throw error
      throw new DuprApiError('Failed to create DUPR player')
    }
  }

  async searchPlayers(query: string, limit: number = 10): Promise<DuprPlayerSearch> {
    try {
      const searchParams = new URLSearchParams({
        q: query,
        limit: limit.toString(),
      })

      const response = await this.makeRequest<any>(`/players/search?${searchParams}`)

      const players = response.results?.map((player: any) => ({
        id: player.id,
        name: player.fullName || `${player.firstName} ${player.lastName}`,
        email: player.email,
        rating: player.rating || player.currentRating,
        location: player.location,
        totalMatches: player.totalMatches || player.matchesPlayed,
        wins: player.wins || player.matchesWon,
        losses: player.losses || (player.totalMatches - player.wins),
        winPercentage: player.winPercentage || (player.wins / player.totalMatches * 100),
      })) || []

      return {
        players,
        totalResults: response.total || players.length,
      }
    } catch (error) {
      if (error instanceof DuprApiError) throw error
      throw new DuprApiError('Failed to search DUPR players')
    }
  }

  async getPlayerById(playerId: string): Promise<DuprPlayer | null> {
    try {
      const response = await this.makeRequest<any>(`/players/${playerId}`)

      return {
        id: response.id,
        name: response.fullName || `${response.firstName} ${response.lastName}`,
        email: response.email,
        rating: response.rating || response.currentRating,
        location: response.location,
        totalMatches: response.totalMatches || response.matchesPlayed,
        wins: response.wins || response.matchesWon,
        losses: response.losses || (response.totalMatches - response.wins),
        winPercentage: response.winPercentage || (response.wins / response.totalMatches * 100),
      }
    } catch (error) {
      if (error instanceof DuprApiError && error.status === 404) {
        return null
      }
      if (error instanceof DuprApiError) throw error
      throw new DuprApiError('Failed to fetch DUPR player')
    }
  }

  async getPlayerAnalytics(playerId: string): Promise<DuprPlayerAnalytics> {
    try {
      const [matchesResponse, ratingsResponse] = await Promise.all([
        this.makeRequest<any>(`/players/${playerId}/matches?limit=50`),
        this.makeRequest<any>(`/players/${playerId}/ratings`),
      ])

      const matches: DuprMatch[] = matchesResponse.matches?.map((match: any) => ({
        id: match.id,
        date: match.date || match.playedAt,
        opponent: match.opponent?.name || match.opponentName || 'Unknown',
        result: match.result || (match.won ? 'win' : 'loss'),
        score: match.score || `${match.teamScore || 0}-${match.opponentScore || 0}`,
        ratingChange: match.ratingChange,
      })) || []

      const ratings: DuprRating[] = ratingsResponse.ratings?.map((rating: any) => ({
        date: rating.date,
        rating: rating.rating,
        change: rating.change,
      })) || []

      const totalMatches = matches.length
      const wins = matches.filter(m => m.result === 'win').length
      const losses = totalMatches - wins
      const currentRating = ratings.length > 0 ? ratings[ratings.length - 1].rating : 2.5
      const allRatings = ratings.map(r => r.rating)

      return {
        playerId,
        matches,
        ratings,
        statistics: {
          totalMatches,
          wins,
          losses,
          winPercentage: totalMatches > 0 ? (wins / totalMatches) * 100 : 0,
          currentRating,
          highestRating: allRatings.length > 0 ? Math.max(...allRatings) : currentRating,
          lowestRating: allRatings.length > 0 ? Math.min(...allRatings) : currentRating,
        },
      }
    } catch (error) {
      if (error instanceof DuprApiError) throw error
      throw new DuprApiError('Failed to fetch DUPR player analytics')
    }
  }
}

export const duprApi = new DuprApiService()
export type { DuprPlayer, DuprPlayerSearch, DuprPlayerAnalytics, CreatePlayerRequest }