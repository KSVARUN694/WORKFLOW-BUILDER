import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']

export interface Database {
  public: {
    Tables: {
      workflows: {
        Row: {
          id: string
          name: string
          description: string | null
          nodes: any
          edges: any
          status: 'draft' | 'active' | 'paused' | 'error'
          created_at: string
          updated_at: string
          user_id: string
          executions_count: number
          last_executed: string | null
          version: number
          template_id: string | null
          is_template: boolean
          category: string | null
          variables: any
          ai_enabled: boolean
          calendar_enabled: boolean
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          nodes: any
          edges: any
          status?: 'draft' | 'active' | 'paused' | 'error'
          created_at?: string
          updated_at?: string
          user_id: string
          executions_count?: number
          last_executed?: string | null
          version?: number
          template_id?: string | null
          is_template?: boolean
          category?: string | null
          variables?: any
          ai_enabled?: boolean
          calendar_enabled?: boolean
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          nodes?: any
          edges?: any
          status?: 'draft' | 'active' | 'paused' | 'error'
          created_at?: string
          updated_at?: string
          user_id?: string
          executions_count?: number
          last_executed?: string | null
          version?: number
          template_id?: string | null
          is_template?: boolean
          category?: string | null
          variables?: any
          ai_enabled?: boolean
          calendar_enabled?: boolean
        }
      }
      workflow_executions: {
        Row: {
          id: string
          workflow_id: string
          status: 'running' | 'completed' | 'failed' | 'cancelled' | 'pending_approval'
          started_at: string
          completed_at: string | null
          execution_data: any
          error_message: string | null
          duration_ms: number | null
          triggered_by: string | null
          trigger_data: any
        }
        Insert: {
          id?: string
          workflow_id: string
          status?: 'running' | 'completed' | 'failed' | 'cancelled' | 'pending_approval'
          started_at?: string
          completed_at?: string | null
          execution_data?: any
          error_message?: string | null
          duration_ms?: number | null
          triggered_by?: string | null
          trigger_data?: any
        }
        Update: {
          id?: string
          workflow_id?: string
          status?: 'running' | 'completed' | 'failed' | 'cancelled' | 'pending_approval'
          started_at?: string
          completed_at?: string | null
          execution_data?: any
          error_message?: string | null
          duration_ms?: number | null
          triggered_by?: string | null
          trigger_data?: any
        }
      }
      calendar_events: {
        Row: {
          id: string
          title: string
          description: string | null
          start_time: string
          end_time: string
          timezone: string
          attendees: any
          meeting_link: string | null
          location: string | null
          booking_page_id: string | null
          workflow_id: string | null
          user_id: string
          created_at: string
          updated_at: string
          status: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
          reminders: any
          forms: any
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          start_time: string
          end_time: string
          timezone: string
          attendees: any
          meeting_link?: string | null
          location?: string | null
          booking_page_id?: string | null
          workflow_id?: string | null
          user_id: string
          created_at?: string
          updated_at?: string
          status?: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
          reminders?: any
          forms?: any
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          start_time?: string
          end_time?: string
          timezone?: string
          attendees?: any
          meeting_link?: string | null
          location?: string | null
          booking_page_id?: string | null
          workflow_id?: string | null
          user_id?: string
          created_at?: string
          updated_at?: string
          status?: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
          reminders?: any
          forms?: any
        }
      }
      booking_pages: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          duration_minutes: number
          buffer_before: number | null
          buffer_after: number | null
          availability: any
          booking_type: 'one_on_one' | 'group' | 'panel' | 'round_robin'
          max_attendees: number | null
          team_members: any
          forms: any
          integrations: any
          branding: any
          workflow_id: string | null
          user_id: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          duration_minutes: number
          buffer_before?: number | null
          buffer_after?: number | null
          availability: any
          booking_type: 'one_on_one' | 'group' | 'panel' | 'round_robin'
          max_attendees?: number | null
          team_members?: any
          forms?: any
          integrations?: any
          branding?: any
          workflow_id?: string | null
          user_id: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          duration_minutes?: number
          buffer_before?: number | null
          buffer_after?: number | null
          availability?: any
          booking_type?: 'one_on_one' | 'group' | 'panel' | 'round_robin'
          max_attendees?: number | null
          team_members?: any
          forms?: any
          integrations?: any
          branding?: any
          workflow_id?: string | null
          user_id?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      integrations: {
        Row: {
          id: string
          name: string
          type: 'calendar' | 'crm' | 'email' | 'messaging' | 'payment' | 'form' | 'project' | 'webhook'
          provider: string
          config: any
          user_id: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          type: 'calendar' | 'crm' | 'email' | 'messaging' | 'payment' | 'form' | 'project' | 'webhook'
          provider: string
          config: any
          user_id: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: 'calendar' | 'crm' | 'email' | 'messaging' | 'payment' | 'form' | 'project' | 'webhook'
          provider?: string
          config?: any
          user_id?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      ai_insights: {
        Row: {
          id: string
          type: 'workflow_optimization' | 'booking_prediction' | 'performance_analysis' | 'next_step_suggestion'
          title: string
          description: string
          confidence_score: number
          data: any
          workflow_id: string | null
          user_id: string
          created_at: string
          is_read: boolean
        }
        Insert: {
          id?: string
          type: 'workflow_optimization' | 'booking_prediction' | 'performance_analysis' | 'next_step_suggestion'
          title: string
          description: string
          confidence_score: number
          data: any
          workflow_id?: string | null
          user_id: string
          created_at?: string
          is_read?: boolean
        }
        Update: {
          id?: string
          type?: 'workflow_optimization' | 'booking_prediction' | 'performance_analysis' | 'next_step_suggestion'
          title?: string
          description?: string
          confidence_score?: number
          data?: any
          workflow_id?: string | null
          user_id?: string
          created_at?: string
          is_read?: boolean
        }
      }
      workflow_templates: {
        Row: {
          id: string
          name: string
          description: string
          category: string
          tags: any
          workflow_data: any
          use_cases: any
          rating: number
          downloads: number
          author_id: string
          is_premium: boolean
          price: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          category: string
          tags: any
          workflow_data: any
          use_cases: any
          rating?: number
          downloads?: number
          author_id: string
          is_premium?: boolean
          price?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          category?: string
          tags?: any
          workflow_data?: any
          use_cases?: any
          rating?: number
          downloads?: number
          author_id?: string
          is_premium?: boolean
          price?: number | null
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}