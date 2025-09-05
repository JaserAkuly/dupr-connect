import { createSupabaseClient } from './supabase'
import { Database } from './supabase'

type DuprAccount = Database['public']['Tables']['dupr_accounts']['Row']
type DuprAccountInsert = Database['public']['Tables']['dupr_accounts']['Insert']
type DuprAccountUpdate = Database['public']['Tables']['dupr_accounts']['Update']
type PlayerAnalytics = Database['public']['Tables']['player_analytics']['Row']
type PlayerAnalyticsInsert = Database['public']['Tables']['player_analytics']['Insert']

export class DatabaseService {
  private supabase = createSupabaseClient()

  async createDuprAccount(data: DuprAccountInsert): Promise<DuprAccount> {
    const { data: account, error } = await this.supabase
      .from('dupr_accounts')
      .insert(data)
      .select()
      .single()

    if (error) throw new Error(`Failed to create DUPR account: ${error.message}`)
    return account
  }

  async getDuprAccount(userId: string): Promise<DuprAccount | null> {
    const { data: account, error } = await this.supabase
      .from('dupr_accounts')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Failed to fetch DUPR account: ${error.message}`)
    }

    return account
  }

  async updateDuprAccount(userId: string, updates: DuprAccountUpdate): Promise<DuprAccount> {
    const { data: account, error } = await this.supabase
      .from('dupr_accounts')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) throw new Error(`Failed to update DUPR account: ${error.message}`)
    return account
  }

  async deleteDuprAccount(userId: string): Promise<void> {
    const { error } = await this.supabase
      .from('dupr_accounts')
      .delete()
      .eq('user_id', userId)

    if (error) throw new Error(`Failed to delete DUPR account: ${error.message}`)
  }

  async addPlayerAnalytics(analytics: PlayerAnalyticsInsert[]): Promise<PlayerAnalytics[]> {
    const { data, error } = await this.supabase
      .from('player_analytics')
      .insert(analytics)
      .select()

    if (error) throw new Error(`Failed to add player analytics: ${error.message}`)
    return data
  }

  async getPlayerAnalytics(duprAccountId: string, limit?: number): Promise<PlayerAnalytics[]> {
    let query = this.supabase
      .from('player_analytics')
      .select('*')
      .eq('dupr_account_id', duprAccountId)
      .order('match_date', { ascending: false })

    if (limit) {
      query = query.limit(limit)
    }

    const { data, error } = await query

    if (error) throw new Error(`Failed to fetch player analytics: ${error.message}`)
    return data || []
  }

  async getPlayerStats(duprAccountId: string): Promise<{
    totalMatches: number
    wins: number
    losses: number
    winPercentage: number
    recentMatches: PlayerAnalytics[]
  }> {
    const analytics = await this.getPlayerAnalytics(duprAccountId)
    
    const totalMatches = analytics.length
    const wins = analytics.filter(a => a.match_result === 'win').length
    const losses = totalMatches - wins
    const winPercentage = totalMatches > 0 ? (wins / totalMatches) * 100 : 0
    const recentMatches = analytics.slice(0, 10)

    return {
      totalMatches,
      wins,
      losses,
      winPercentage,
      recentMatches,
    }
  }

  async syncPlayerData(userId: string, duprPlayerId: string, playerData: any): Promise<DuprAccount> {
    const existingAccount = await this.getDuprAccount(userId)

    const accountData: DuprAccountUpdate = {
      dupr_player_id: duprPlayerId,
      latest_rating: playerData.rating,
      total_matches: playerData.totalMatches,
      wins: playerData.wins,
      losses: playerData.losses,
      updated_at: new Date().toISOString(),
    }

    if (existingAccount) {
      return this.updateDuprAccount(userId, accountData)
    } else {
      return this.createDuprAccount({
        user_id: userId,
        player_name: playerData.name,
        email: playerData.email,
        ...accountData,
      })
    }
  }
}

export const database = new DatabaseService()
export type { DuprAccount, PlayerAnalytics }