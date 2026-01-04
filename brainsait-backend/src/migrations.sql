/* Migration file for BrainSAIT database updates */

-- Add analytics columns
ALTER TABLE agent_metrics ADD COLUMN wellness_score REAL DEFAULT 0;
ALTER TABLE agent_metrics ADD COLUMN recommendations TEXT;

-- Create indexes for better performance
CREATE INDEX idx_metrics_composite ON agent_metrics(agent_id, created_at DESC);
CREATE INDEX idx_archive_date ON metrics_archive(timestamp DESC);

-- Create view for daily summaries
CREATE VIEW daily_metrics_summary AS
SELECT 
  DATE(created_at) as date,
  agent_id,
  COUNT(*) as metric_count,
  AVG(score) as avg_score,
  MAX(score) as max_score,
  MIN(score) as min_score,
  AVG(cognitive_load) as avg_cognitive_load,
  MAX(cognitive_load) as max_cognitive_load
FROM agent_metrics
GROUP BY DATE(created_at), agent_id;

-- Create view for team analytics
CREATE VIEW team_metrics_summary AS
SELECT 
  DATE(am.created_at) as date,
  COUNT(DISTINCT am.agent_id) as active_agents,
  AVG(am.score) as avg_team_score,
  AVG(am.cognitive_load) as avg_team_load,
  MAX(am.cognitive_load) as max_team_load,
  COUNT(*) as total_metrics
FROM agent_metrics am
GROUP BY DATE(am.created_at);
