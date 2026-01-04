/* Schema for BrainSAIT metrics database */

-- Agents table
CREATE TABLE IF NOT EXISTS agents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  agent_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  department TEXT,
  status TEXT DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT
);

-- Agent metrics table
CREATE TABLE IF NOT EXISTS agent_metrics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  agent_id TEXT NOT NULL,
  score REAL NOT NULL,
  complexity TEXT NOT NULL,
  engagement TEXT NOT NULL,
  cognitive_load REAL NOT NULL,
  tasks_completed INTEGER DEFAULT 0,
  handle_time REAL DEFAULT 0,
  satisfaction REAL DEFAULT 0,
  adherence REAL DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (agent_id) REFERENCES agents(agent_id)
);

-- Metrics archive table
CREATE TABLE IF NOT EXISTS metrics_archive (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp TEXT NOT NULL,
  data TEXT NOT NULL,
  count INTEGER DEFAULT 1,
  created_at TEXT NOT NULL
);

-- Team analytics table
CREATE TABLE IF NOT EXISTS team_analytics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id TEXT NOT NULL,
  avg_score REAL,
  avg_cognitive_load REAL,
  total_agents INTEGER,
  peak_load_time TEXT,
  recorded_at TEXT NOT NULL
);

-- Configuration table
CREATE TABLE IF NOT EXISTS config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Insert default configuration
INSERT INTO config (key, value, updated_at) VALUES
  ('cognitive_load_warning', '70', datetime('now')),
  ('cognitive_load_critical', '85', datetime('now')),
  ('performance_warning', '60', datetime('now')),
  ('engagement_low', '0.5', datetime('now'))
ON CONFLICT(key) DO NOTHING;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_agent_id ON agents(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_email ON agents(email);
CREATE INDEX IF NOT EXISTS idx_metrics_agent ON agent_metrics(agent_id);
CREATE INDEX IF NOT EXISTS idx_metrics_created ON agent_metrics(created_at);
CREATE INDEX IF NOT EXISTS idx_metrics_score ON agent_metrics(score);
CREATE INDEX IF NOT EXISTS idx_archive_timestamp ON metrics_archive(timestamp);
CREATE INDEX IF NOT EXISTS idx_team_id ON team_analytics(team_id);
