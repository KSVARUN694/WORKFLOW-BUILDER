/*
  # Create workflows schema

  1. New Tables
    - `workflows`
      - `id` (uuid, primary key)
      - `name` (text)
      - `description` (text, nullable)
      - `nodes` (jsonb)
      - `edges` (jsonb)
      - `status` (enum: draft, active, paused, error)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
      - `user_id` (uuid, foreign key)
      - `executions_count` (integer)
      - `last_executed` (timestamp, nullable)
    
    - `workflow_executions`
      - `id` (uuid, primary key)
      - `workflow_id` (uuid, foreign key)
      - `status` (enum: running, completed, failed)
      - `started_at` (timestamp)
      - `completed_at` (timestamp, nullable)
      - `execution_data` (jsonb)
      - `error_message` (text, nullable)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

-- Create custom types
CREATE TYPE workflow_status AS ENUM ('draft', 'active', 'paused', 'error');
CREATE TYPE execution_status AS ENUM ('running', 'completed', 'failed');

-- Create workflows table
CREATE TABLE IF NOT EXISTS workflows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  nodes jsonb DEFAULT '[]'::jsonb,
  edges jsonb DEFAULT '[]'::jsonb,
  status workflow_status DEFAULT 'draft',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  executions_count integer DEFAULT 0,
  last_executed timestamptz
);

-- Create workflow_executions table
CREATE TABLE IF NOT EXISTS workflow_executions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id uuid REFERENCES workflows(id) ON DELETE CASCADE,
  status execution_status DEFAULT 'running',
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  execution_data jsonb DEFAULT '{}'::jsonb,
  error_message text
);

-- Enable Row Level Security
ALTER TABLE workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflow_executions ENABLE ROW LEVEL SECURITY;

-- Create policies for workflows
CREATE POLICY "Users can read own workflows"
  ON workflows
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own workflows"
  ON workflows
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own workflows"
  ON workflows
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own workflows"
  ON workflows
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create policies for workflow_executions
CREATE POLICY "Users can read own workflow executions"
  ON workflow_executions
  FOR SELECT
  TO authenticated
  USING (
    workflow_id IN (
      SELECT id FROM workflows WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create workflow executions"
  ON workflow_executions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    workflow_id IN (
      SELECT id FROM workflows WHERE user_id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS workflows_user_id_idx ON workflows(user_id);
CREATE INDEX IF NOT EXISTS workflows_status_idx ON workflows(status);
CREATE INDEX IF NOT EXISTS workflows_updated_at_idx ON workflows(updated_at DESC);
CREATE INDEX IF NOT EXISTS workflow_executions_workflow_id_idx ON workflow_executions(workflow_id);
CREATE INDEX IF NOT EXISTS workflow_executions_status_idx ON workflow_executions(status);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for workflows updated_at
CREATE TRIGGER update_workflows_updated_at
  BEFORE UPDATE ON workflows
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();