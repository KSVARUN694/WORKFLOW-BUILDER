export interface WorkflowNode {
  id: string
  type: 'trigger' | 'action' | 'condition' | 'webhook' | 'delay' | 'email' | 'database' | 'api' | 'approval' | 'loop' | 'ai' | 'calendar'
  data: {
    label: string
    config?: any
    inputs?: Record<string, any>
    outputs?: Record<string, any>
    variables?: Record<string, any>
    aiConfig?: {
      model?: string
      prompt?: string
      temperature?: number
    }
    approvalConfig?: {
      assignees?: string[]
      deadline?: string
      description?: string
    }
    [key: string]: any
  }
  position: { x: number; y: number }
  style?: Record<string, any>
}

export interface WorkflowEdge {
  id: string
  source: string
  target: string
  sourceHandle?: string
  targetHandle?: string
  type?: 'default' | 'straight' | 'step' | 'smoothstep'
  animated?: boolean
  style?: Record<string, any>
  label?: string
  data?: {
    relationship: 'association' | 'dependency' | 'sequence'
    condition?: string
    variables?: Record<string, any>
  }
}

export interface Workflow {
  id?: string
  name: string
  description?: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  status: 'draft' | 'active' | 'paused' | 'error'
  created_at?: string
  updated_at?: string
  executions_count?: number
  last_executed?: string | null
  user_id?: string
  tags?: string[]
  version?: number
  template_id?: string
  is_template?: boolean
  category?: string
  variables?: Record<string, any>
  ai_enabled?: boolean
  calendar_enabled?: boolean
}

export interface WorkflowExecution {
  id: string
  workflow_id: string
  status: 'running' | 'completed' | 'failed' | 'cancelled' | 'pending_approval'
  started_at: string
  completed_at?: string | null
  execution_data: {
    nodes_executed: string[]
    current_node?: string
    outputs?: Record<string, any>
    variables?: Record<string, any>
    errors?: Array<{
      node_id: string
      message: string
      timestamp: string
    }>
    approvals?: Array<{
      node_id: string
      status: 'pending' | 'approved' | 'rejected'
      assignee: string
      timestamp: string
    }>
  }
  error_message?: string | null
  duration_ms?: number
  triggered_by?: 'manual' | 'webhook' | 'schedule' | 'calendar' | 'ai'
  trigger_data?: any
}

export interface CalendarEvent {
  id: string
  title: string
  description?: string
  start_time: string
  end_time: string
  timezone: string
  attendees: Array<{
    email: string
    name?: string
    status: 'pending' | 'accepted' | 'declined'
  }>
  meeting_link?: string
  location?: string
  booking_page_id?: string
  workflow_id?: string
  user_id: string
  created_at: string
  updated_at: string
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
  reminders?: Array<{
    type: 'email' | 'sms' | 'whatsapp'
    minutes_before: number
  }>
  forms?: {
    pre_meeting?: any
    post_meeting?: any
  }
}

export interface BookingPage {
  id: string
  name: string
  slug: string
  description?: string
  duration_minutes: number
  buffer_before?: number
  buffer_after?: number
  availability: {
    timezone: string
    working_hours: Array<{
      day: number // 0-6 (Sunday-Saturday)
      start: string // HH:mm
      end: string // HH:mm
    }>
    date_overrides?: Array<{
      date: string
      available: boolean
      hours?: { start: string; end: string }
    }>
  }
  booking_type: 'one_on_one' | 'group' | 'panel' | 'round_robin'
  max_attendees?: number
  team_members?: string[]
  forms: {
    pre_booking?: any
    post_booking?: any
  }
  integrations: {
    calendar_id?: string
    meeting_provider?: 'zoom' | 'meet' | 'teams'
    payment_required?: boolean
    payment_amount?: number
  }
  branding: {
    logo?: string
    colors?: {
      primary: string
      secondary: string
    }
    custom_css?: string
  }
  workflow_id?: string
  user_id: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Integration {
  id: string
  name: string
  type: 'calendar' | 'crm' | 'email' | 'messaging' | 'payment' | 'form' | 'project' | 'webhook'
  provider: string
  config: {
    api_key?: string
    access_token?: string
    refresh_token?: string
    webhook_url?: string
    [key: string]: any
  }
  user_id: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AIInsight {
  id: string
  type: 'workflow_optimization' | 'booking_prediction' | 'performance_analysis' | 'next_step_suggestion'
  title: string
  description: string
  confidence_score: number
  data: any
  workflow_id?: string
  user_id: string
  created_at: string
  is_read: boolean
}

export interface WorkflowTemplate {
  id: string
  name: string
  description: string
  category: string
  tags: string[]
  workflow_data: {
    nodes: WorkflowNode[]
    edges: WorkflowEdge[]
  }
  use_cases: string[]
  rating: number
  downloads: number
  author_id: string
  is_premium: boolean
  price?: number
  created_at: string
  updated_at: string
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'system'
  layout_view: 'grid' | 'list' | 'kanban'
  animations_enabled: boolean
  default_workflow_type: string
  timezone: string
  language: string
  notifications: {
    email_on_failure: boolean
    email_on_success: boolean
    browser_notifications: boolean
    sms_reminders: boolean
    whatsapp_notifications: boolean
  }
  editor_preferences: {
    snap_to_grid: boolean
    show_minimap: boolean
    auto_save: boolean
    auto_save_interval: number
    grid_size: number
  }
  calendar_preferences: {
    default_duration: number
    buffer_time: number
    working_hours: Array<{
      day: number
      start: string
      end: string
    }>
  }
  ai_preferences: {
    auto_suggestions: boolean
    voice_input: boolean
    smart_scheduling: boolean
  }
}

export interface AnalyticsData {
  execution_stats: {
    total_executions: number
    success_rate: number
    failure_rate: number
    avg_duration_ms: number
    pending_approvals: number
  }
  booking_stats: {
    total_bookings: number
    completion_rate: number
    no_show_rate: number
    avg_booking_value: number
  }
  node_usage: Array<{
    node_type: string
    usage_count: number
    success_rate: number
  }>
  workflow_performance: Array<{
    workflow_id: string
    workflow_name: string
    execution_count: number
    success_rate: number
    avg_duration_ms: number
    roi_score?: number
  }>
  booking_performance: Array<{
    booking_page_id: string
    page_name: string
    total_bookings: number
    conversion_rate: number
    revenue?: number
  }>
  execution_timeline: Array<{
    date: string
    successful: number
    failed: number
    bookings: number
  }>
  ai_insights: AIInsight[]
}