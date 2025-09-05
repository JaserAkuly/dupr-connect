import { createClient } from '@supabase/supabase-js'
import { createClientComponentClient, createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const createSupabaseClient = () => createClientComponentClient()

export const createSupabaseServerClient = () => createServerComponentClient({ cookies })

export type Database = {
  public: {
    Tables: {
      dupr_accounts: {
        Row: {
          id: string
          user_id: string
          dupr_player_id: string | null
          player_name: string
          email: string
          join_date: string
          latest_rating: number | null
          total_matches: number | null
          wins: number | null
          losses: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          dupr_player_id?: string | null
          player_name: string
          email: string
          join_date?: string
          latest_rating?: number | null
          total_matches?: number | null
          wins?: number | null
          losses?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          dupr_player_id?: string | null
          player_name?: string
          email?: string
          join_date?: string
          latest_rating?: number | null
          total_matches?: number | null
          wins?: number | null
          losses?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      player_analytics: {
        Row: {
          id: string
          dupr_account_id: string
          match_date: string
          opponent_name: string
          match_result: 'win' | 'loss'
          score: string
          rating_change: number | null
          created_at: string
        }
        Insert: {
          id?: string
          dupr_account_id: string
          match_date: string
          opponent_name: string
          match_result: 'win' | 'loss'
          score: string
          rating_change?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          dupr_account_id?: string
          match_date?: string
          opponent_name?: string
          match_result?: 'win' | 'loss'
          score?: string
          rating_change?: number | null
          created_at?: string
        }
      }
    }
  }
}