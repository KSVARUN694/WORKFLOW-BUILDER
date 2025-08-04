/*
  # Create missing database tables

  1. New Tables
    - `calendar_events` - Store calendar events and bookings
    - `booking_pages` - Store booking page configurations  
    - `integrations` - Store user integrations with external services
    - `ai_insights` - Store AI-generated insights and suggestions
    - `workflow_templates` - Store workflow templates for marketplace

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data

  3. Indexes
    - Add performance indexes for common queries
    - Foreign key relationships for data integrity
*/

-- Create calendar_events table
CREATE TABLE IF NOT EXISTS calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  timezone text NOT NULL DEFAULT 'UTC',
  attendees jsonb DEFAULT '[]'::jsonb,
  meeting_link text,
  location text,
  booking_page_id uuid,
  workflow_id uuid,
  user_id uuid NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  status text DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no_show')),
  reminders jsonb DEFAULT '[]'::jsonb,
  forms jsonb DEFAULT '{}'::jsonb
);

-- Create booking_pages table
CREATE TABLE IF NOT EXISTS booking_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  duration_minutes integer NOT NULL DEFAULT 30,
  buffer_before integer DEFAULT 0,
  buffer_after integer DEFAULT 0,
  availability jsonb DEFAULT '{}'::jsonb,
  booking_type text DEFAULT 'one_on_one' CHECK (booking_type IN ('one_on_one', 'group', 'panel', 'round_robin')),
  max_attendees integer,
  team_members jsonb DEFAULT '[]'::jsonb,
  forms jsonb DEFAULT '{}'::jsonb,
  integrations jsonb DEFAULT '{}'::jsonb,
  branding jsonb DEFAULT '{}'::jsonb,
  workflow_id uuid,
  user_id uuid NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create integrations table
CREATE TABLE IF NOT EXISTS integrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('calendar', 'crm', 'email', 'messaging', 'payment', 'form', 'project', 'webhook')),
  provider text NOT NULL,
  config jsonb DEFAULT '{}'::jsonb,
  user_id uuid NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create ai_insights table
CREATE TABLE IF NOT EXISTS ai_insights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('workflow_optimization', 'booking_prediction', 'performance_analysis', 'next_step_suggestion')),
  title text NOT NULL,
  description text NOT NULL,
  confidence_score numeric(3,2) DEFAULT 0.0 CHECK (confidence_score >= 0.0 AND confidence_score <= 1.0),
  data jsonb DEFAULT '{}'::jsonb,
  workflow_id uuid,
  user_id uuid NOT NULL,
  created_at timestamptz DEFAULT now(),
  is_read boolean DEFAULT false
);

-- Create workflow_templates table
CREATE TABLE IF NOT EXISTS workflow_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  tags jsonb DEFAULT '[]'::jsonb,
  workflow_data jsonb NOT NULL,
  use_cases jsonb DEFAULT '[]'::jsonb,
  rating numeric(2,1) DEFAULT 0.0 CHECK (rating >= 0.0 AND rating <= 5.0),
  downloads integer DEFAULT 0,
  author_id uuid NOT NULL,
  is_premium boolean DEFAULT false,
  price numeric(10,2),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add missing columns to existing tables if they don't exist
DO $$
BEGIN
  -- Add columns to workflows table
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflows' AND column_name = 'version') THEN
    ALTER TABLE workflows ADD COLUMN version integer DEFAULT 1;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflows' AND column_name = 'template_id') THEN
    ALTER TABLE workflows ADD COLUMN template_id uuid;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflows' AND column_name = 'is_template') THEN
    ALTER TABLE workflows ADD COLUMN is_template boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflows' AND column_name = 'category') THEN
    ALTER TABLE workflows ADD COLUMN category text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflows' AND column_name = 'variables') THEN
    ALTER TABLE workflows ADD COLUMN variables jsonb DEFAULT '{}'::jsonb;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflows' AND column_name = 'ai_enabled') THEN
    ALTER TABLE workflows ADD COLUMN ai_enabled boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflows' AND column_name = 'calendar_enabled') THEN
    ALTER TABLE workflows ADD COLUMN calendar_enabled boolean DEFAULT false;
  END IF;

  -- Add columns to workflow_executions table
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_executions' AND column_name = 'duration_ms') THEN
    ALTER TABLE workflow_executions ADD COLUMN duration_ms integer;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_executions' AND column_name = 'triggered_by') THEN
    ALTER TABLE workflow_executions ADD COLUMN triggered_by text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_executions' AND column_name = 'trigger_data') THEN
    ALTER TABLE workflow_executions ADD COLUMN trigger_data jsonb DEFAULT '{}'::jsonb;
  END IF;

  -- Update execution_status enum if needed
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'cancelled' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'execution_status')) THEN
    ALTER TYPE execution_status ADD VALUE 'cancelled';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'pending_approval' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'execution_status')) THEN
    ALTER TYPE execution_status ADD VALUE 'pending_approval';
  END IF;
END $$;

-- Enable RLS on all tables
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflow_templates ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for calendar_events
CREATE POLICY "Users can manage own calendar events"
  ON calendar_events
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create RLS policies for booking_pages
CREATE POLICY "Users can manage own booking pages"
  ON booking_pages
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create RLS policies for integrations
CREATE POLICY "Users can manage own integrations"
  ON integrations
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create RLS policies for ai_insights
CREATE POLICY "Users can manage own AI insights"
  ON ai_insights
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create RLS policies for workflow_templates
CREATE POLICY "Users can read all templates"
  ON workflow_templates
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can manage own templates"
  ON workflow_templates
  FOR ALL
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS calendar_events_user_id_idx ON calendar_events(user_id);
CREATE INDEX IF NOT EXISTS calendar_events_start_time_idx ON calendar_events(start_time);
CREATE INDEX IF NOT EXISTS calendar_events_status_idx ON calendar_events(status);

CREATE INDEX IF NOT EXISTS booking_pages_user_id_idx ON booking_pages(user_id);
CREATE INDEX IF NOT EXISTS booking_pages_slug_idx ON booking_pages(slug);
CREATE INDEX IF NOT EXISTS booking_pages_is_active_idx ON booking_pages(is_active);

CREATE INDEX IF NOT EXISTS integrations_user_id_idx ON integrations(user_id);
CREATE INDEX IF NOT EXISTS integrations_type_idx ON integrations(type);
CREATE INDEX IF NOT EXISTS integrations_is_active_idx ON integrations(is_active);

CREATE INDEX IF NOT EXISTS ai_insights_user_id_idx ON ai_insights(user_id);
CREATE INDEX IF NOT EXISTS ai_insights_type_idx ON ai_insights(type);
CREATE INDEX IF NOT EXISTS ai_insights_is_read_idx ON ai_insights(is_read);

CREATE INDEX IF NOT EXISTS workflow_templates_category_idx ON workflow_templates(category);
CREATE INDEX IF NOT EXISTS workflow_templates_is_premium_idx ON workflow_templates(is_premium);
CREATE INDEX IF NOT EXISTS workflow_templates_rating_idx ON workflow_templates(rating DESC);

-- Add foreign key constraints
DO $$
BEGIN
  -- Add foreign key for calendar_events.user_id if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'calendar_events_user_id_fkey') THEN
    ALTER TABLE calendar_events ADD CONSTRAINT calendar_events_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
  
  -- Add foreign key for calendar_events.workflow_id if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'calendar_events_workflow_id_fkey') THEN
    ALTER TABLE calendar_events ADD CONSTRAINT calendar_events_workflow_id_fkey 
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE SET NULL;
  END IF;
  
  -- Add foreign key for booking_pages.user_id if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'booking_pages_user_id_fkey') THEN
    ALTER TABLE booking_pages ADD CONSTRAINT booking_pages_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
  
  -- Add foreign key for integrations.user_id if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'integrations_user_id_fkey') THEN
    ALTER TABLE integrations ADD CONSTRAINT integrations_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
  
  -- Add foreign key for ai_insights.user_id if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'ai_insights_user_id_fkey') THEN
    ALTER TABLE ai_insights ADD CONSTRAINT ai_insights_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
  
  -- Add foreign key for workflow_templates.author_id if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'workflow_templates_author_id_fkey') THEN
    ALTER TABLE workflow_templates ADD CONSTRAINT workflow_templates_author_id_fkey 
    FOREIGN KEY (author_id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Create trigger for updated_at columns
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.triggers WHERE trigger_name = 'update_calendar_events_updated_at') THEN
    CREATE TRIGGER update_calendar_events_updated_at 
    BEFORE UPDATE ON calendar_events 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.triggers WHERE trigger_name = 'update_booking_pages_updated_at') THEN
    CREATE TRIGGER update_booking_pages_updated_at 
    BEFORE UPDATE ON booking_pages 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.triggers WHERE trigger_name = 'update_integrations_updated_at') THEN
    CREATE TRIGGER update_integrations_updated_at 
    BEFORE UPDATE ON integrations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.triggers WHERE trigger_name = 'update_workflow_templates_updated_at') THEN
    CREATE TRIGGER update_workflow_templates_updated_at 
    BEFORE UPDATE ON workflow_templates 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;