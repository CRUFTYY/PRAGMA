export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      _prisma_migrations: {
        Row: {
          applied_steps_count: number
          checksum: string
          finished_at: string | null
          id: string
          logs: string | null
          migration_name: string
          rolled_back_at: string | null
          started_at: string
        }
        Insert: {
          applied_steps_count?: number
          checksum: string
          finished_at?: string | null
          id: string
          logs?: string | null
          migration_name: string
          rolled_back_at?: string | null
          started_at?: string
        }
        Update: {
          applied_steps_count?: number
          checksum?: string
          finished_at?: string | null
          id?: string
          logs?: string | null
          migration_name?: string
          rolled_back_at?: string | null
          started_at?: string
        }
        Relationships: []
      }
      commercial_products: {
        Row: {
          cost: number
          created_at: string
          currency: string
          id: string
          is_fractioned: boolean
          name: string
          parts: number | null
          price_full: number
          price_part: number | null
          user_id: string
        }
        Insert: {
          cost: number
          created_at?: string
          currency?: string
          id?: string
          is_fractioned?: boolean
          name: string
          parts?: number | null
          price_full: number
          price_part?: number | null
          user_id: string
        }
        Update: {
          cost?: number
          created_at?: string
          currency?: string
          id?: string
          is_fractioned?: boolean
          name?: string
          parts?: number | null
          price_full?: number
          price_part?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "commercial_products_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      diagnostic_wallets: {
        Row: {
          created_at: string
          currency: string
          id: string
          name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          currency?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diagnostic_wallets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          category: string
          context: string | null
          created_at: string
          currency: string
          description: string
          executed_at: string
          id: string
          importance_level: Database["public"]["Enums"]["expense_importance"]
          is_income: boolean
          user_id: string
          wallet_id: string | null
        }
        Insert: {
          amount: number
          category: string
          context?: string | null
          created_at?: string
          currency?: string
          description: string
          executed_at?: string
          id?: string
          importance_level: Database["public"]["Enums"]["expense_importance"]
          is_income?: boolean
          user_id: string
          wallet_id?: string | null
        }
        Update: {
          amount?: number
          category?: string
          context?: string | null
          created_at?: string
          currency?: string
          description?: string
          executed_at?: string
          id?: string
          importance_level?: Database["public"]["Enums"]["expense_importance"]
          is_income?: boolean
          user_id?: string
          wallet_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expenses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "diagnostic_wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      fund_assets: {
        Row: {
          fund_id: string
          id: string
          symbol: string
          type: string
          weight: number
        }
        Insert: {
          fund_id: string
          id?: string
          symbol: string
          type: string
          weight: number
        }
        Update: {
          fund_id?: string
          id?: string
          symbol?: string
          type?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "fund_assets_fund_id_fkey"
            columns: ["fund_id"]
            isOneToOne: false
            referencedRelation: "investment_funds"
            referencedColumns: ["id"]
          },
        ]
      }
      investment_funds: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      investment_theses: {
        Row: {
          conviction: number
          created_at: string
          horizon: string
          id: string
          price_target: number | null
          stop_loss: number | null
          strategy: string
          thesis_notes: string | null
          transaction_id: string
        }
        Insert: {
          conviction: number
          created_at?: string
          horizon: string
          id?: string
          price_target?: number | null
          stop_loss?: number | null
          strategy: string
          thesis_notes?: string | null
          transaction_id: string
        }
        Update: {
          conviction?: number
          created_at?: string
          horizon?: string
          id?: string
          price_target?: number | null
          stop_loss?: number | null
          strategy?: string
          thesis_notes?: string | null
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "investment_theses_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          external_id: string | null
          external_ref: string | null
          id: string
          method: string
          status: Database["public"]["Enums"]["payment_status"]
          updated_at: string | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          external_id?: string | null
          external_ref?: string | null
          id?: string
          method?: string
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          external_id?: string | null
          external_ref?: string | null
          id?: string
          method?: string
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolios: {
        Row: {
          created_at: string
          currency: string
          description: string | null
          id: string
          name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      position_orders: {
        Row: {
          asset_symbol: string
          asset_type: string
          cancelled_at: string | null
          close_percentage: number
          created_at: string
          executed_price: number | null
          executed_quantity: number | null
          executed_transaction_id: string | null
          id: string
          is_short: boolean
          kind: Database["public"]["Enums"]["position_order_kind"]
          label: string | null
          last_error: string | null
          level: number
          portfolio_id: string
          source_transaction_id: string | null
          status: Database["public"]["Enums"]["position_order_status"]
          trigger_price: number
          triggered_at: string | null
          user_id: string
        }
        Insert: {
          asset_symbol: string
          asset_type: string
          cancelled_at?: string | null
          close_percentage?: number
          created_at?: string
          executed_price?: number | null
          executed_quantity?: number | null
          executed_transaction_id?: string | null
          id?: string
          is_short?: boolean
          kind: Database["public"]["Enums"]["position_order_kind"]
          label?: string | null
          last_error?: string | null
          level?: number
          portfolio_id: string
          source_transaction_id?: string | null
          status?: Database["public"]["Enums"]["position_order_status"]
          trigger_price: number
          triggered_at?: string | null
          user_id: string
        }
        Update: {
          asset_symbol?: string
          asset_type?: string
          cancelled_at?: string | null
          close_percentage?: number
          created_at?: string
          executed_price?: number | null
          executed_quantity?: number | null
          executed_transaction_id?: string | null
          id?: string
          is_short?: boolean
          kind?: Database["public"]["Enums"]["position_order_kind"]
          label?: string | null
          last_error?: string | null
          level?: number
          portfolio_id?: string
          source_transaction_id?: string | null
          status?: Database["public"]["Enums"]["position_order_status"]
          trigger_price?: number
          triggered_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      price_alerts: {
        Row: {
          condition: string
          created_at: string
          id: string
          is_active: boolean
          symbol: string
          target_price: number
          user_id: string
        }
        Insert: {
          condition: string
          created_at?: string
          id?: string
          is_active?: boolean
          symbol: string
          target_price: number
          user_id: string
        }
        Update: {
          condition?: string
          created_at?: string
          id?: string
          is_active?: boolean
          symbol?: string
          target_price?: number
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          backup_enabled: boolean
          backup_timezone: string
          diagnostic_sync: boolean
          email: string | null
          full_name: string | null
          has_seen_onboarding: boolean
          id: string
          is_pro: boolean
          last_seen: string | null
          mp_subscription_id: string | null
          preferred_fx: string
          privacy_mode: boolean
          pro_expires_at: string | null
          risk_profile: string | null
          telemetry_enabled: boolean
          updated_at: string | null
          username: string | null
          website: string | null
        }
        Insert: {
          avatar_url?: string | null
          backup_enabled?: boolean
          backup_timezone?: string
          diagnostic_sync?: boolean
          email?: string | null
          full_name?: string | null
          has_seen_onboarding?: boolean
          id: string
          is_pro?: boolean
          last_seen?: string | null
          mp_subscription_id?: string | null
          preferred_fx?: string
          privacy_mode?: boolean
          pro_expires_at?: string | null
          risk_profile?: string | null
          telemetry_enabled?: boolean
          updated_at?: string | null
          username?: string | null
          website?: string | null
        }
        Update: {
          avatar_url?: string | null
          backup_enabled?: boolean
          backup_timezone?: string
          diagnostic_sync?: boolean
          email?: string | null
          full_name?: string | null
          has_seen_onboarding?: boolean
          id?: string
          is_pro?: boolean
          last_seen?: string | null
          mp_subscription_id?: string | null
          preferred_fx?: string
          privacy_mode?: boolean
          pro_expires_at?: string | null
          risk_profile?: string | null
          telemetry_enabled?: boolean
          updated_at?: string | null
          username?: string | null
          website?: string | null
        }
        Relationships: []
      }
      system_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      trading_sessions: {
        Row: {
          adv_stats: Json
          created_at: string
          id: string
          name: string
          stats: Json
          total_pnl: number | null
          trades: Json
          trades_count: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          adv_stats?: Json
          created_at?: string
          id?: string
          name: string
          stats?: Json
          total_pnl?: number | null
          trades?: Json
          trades_count?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          adv_stats?: Json
          created_at?: string
          id?: string
          name?: string
          stats?: Json
          total_pnl?: number | null
          trades?: Json
          trades_count?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          asset_symbol: string
          asset_type: string
          created_at: string
          currency: string
          deduct_from_cash: boolean
          exchange: string | null
          executed_at: string
          external_id: string | null
          id: string
          is_short: boolean
          leverage: number | null
          liquidation_price: number | null
          notes: string | null
          portfolio_id: string
          price_per_unit: number | null
          quantity: number
          transaction_type: Database["public"]["Enums"]["transaction_type"]
          user_id: string
        }
        Insert: {
          asset_symbol: string
          asset_type: string
          created_at?: string
          currency?: string
          deduct_from_cash?: boolean
          exchange?: string | null
          executed_at?: string
          external_id?: string | null
          id?: string
          is_short?: boolean
          leverage?: number | null
          liquidation_price?: number | null
          notes?: string | null
          portfolio_id: string
          price_per_unit?: number | null
          quantity: number
          transaction_type: Database["public"]["Enums"]["transaction_type"]
          user_id: string
        }
        Update: {
          asset_symbol?: string
          asset_type?: string
          created_at?: string
          currency?: string
          deduct_from_cash?: boolean
          exchange?: string | null
          executed_at?: string
          external_id?: string | null
          id?: string
          is_short?: boolean
          leverage?: number | null
          liquidation_price?: number | null
          notes?: string | null
          portfolio_id?: string
          price_per_unit?: number | null
          quantity?: number
          transaction_type?: Database["public"]["Enums"]["transaction_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_portfolio_id_fkey"
            columns: ["portfolio_id"]
            isOneToOne: false
            referencedRelation: "portfolios"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      expense_importance: "VITAL" | "ESTRATEGICO" | "FLEXIBLE" | "ELIMINABLE"
      payment_status: "PENDING" | "PAID" | "FAILED" | "REFUNDED"
      position_order_kind: "TAKE_PROFIT" | "STOP_LOSS"
      position_order_status: "PENDING" | "TRIGGERED" | "CANCELLED" | "FAILED"
      transaction_type:
        | "BUY"
        | "SELL"
        | "DIVIDEND"
        | "DEPOSIT"
        | "WITHDRAWAL"
        | "ADJUSTMENT"
        | "TRANSFER_OUT"
        | "TRANSFER_IN"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">
type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends { Row: infer R }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends { Row: infer R }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends { Insert: infer I }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends { Insert: infer I }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends { Update: infer U }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends { Update: infer U }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      expense_importance: ["VITAL", "ESTRATEGICO", "FLEXIBLE", "ELIMINABLE"],
      payment_status: ["PENDING", "PAID", "FAILED", "REFUNDED"],
      position_order_kind: ["TAKE_PROFIT", "STOP_LOSS"],
      position_order_status: ["PENDING", "TRIGGERED", "CANCELLED", "FAILED"],
      transaction_type: ["BUY", "SELL", "DIVIDEND", "DEPOSIT", "WITHDRAWAL", "ADJUSTMENT", "TRANSFER_OUT", "TRANSFER_IN"],
    },
  },
} as const
