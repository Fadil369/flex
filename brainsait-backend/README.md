# BrainSAIT API - Cloudflare Workers Backend

High-performance backend API for BrainSAIT cognitive analytics platform built with Cloudflare Workers.

## 📚 Architecture

```
├── 🔄 Workers (Compute) - API endpoints
├── 🔑 KV (Key-Value Store) - Fast caching & real-time data
├── 💾 D1 (SQLite Database) - Structured metrics & historical data
├── 📦 R2 (Object Storage) - File uploads & recordings
├── 🔗 Durable Objects - Real-time state management
└── ⏰ Scheduled Workers - Cron jobs for aggregation
```

## 🚀 Features

- **Real-time Metrics** - Store and retrieve agent performance data instantly
- **Multi-layer Caching** - KV for speed, D1 for persistence
- **Durable Objects** - Stateful aggregation and real-time metrics
- **RESTful API** - Clean endpoints for all operations
- **Type-Safe** - Full TypeScript support
- **Scalable** - Handles millions of requests per day

## 📋 Endpoints

### Health
- `GET /health` - Health check

### Metrics
- `GET /metrics` - List all metrics
- `POST /metrics` - Save agent metrics
- `GET /metrics/:agentId` - Get agent's latest metrics
- `GET /metrics/:agentId/history` - Get agent's metrics history
- `DELETE /metrics/:agentId` - Delete agent metrics

### Agents
- `GET /agents` - List all agents
- `POST /agents` - Create new agent
- `GET /agents/:agentId` - Get agent details
- `PUT /agents/:agentId` - Update agent
- `DELETE /agents/:agentId` - Delete agent

## 🗄️ Database Schema

### Agents Table
```sql
agent_id (TEXT, UNIQUE)
name (TEXT)
email (TEXT, UNIQUE)
department (TEXT)
status (TEXT)
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

### Agent Metrics Table
```sql
agent_id (TEXT, FK)
score (REAL 0-100)
complexity (TEXT: Low/Medium/High)
engagement (TEXT: Low/Medium/High)
cognitive_load (REAL 0-100)
tasks_completed (INTEGER)
handle_time (REAL)
satisfaction (REAL)
adherence (REAL)
created_at (TIMESTAMP)
```

## 🔑 Storage Strategy

### KV Namespaces
1. **METRICS_STORE** - Raw metrics (7-day TTL)
2. **AGENT_CACHE** - Latest agent data (5-minute TTL)
3. **CONFIG_STORE** - Configuration & thresholds

### R2 Bucket
- `brainsait-files` - Uploads, recordings, exports

### D1 Database
- Long-term metrics storage
- Historical analytics
- Team summaries
- Configuration

## 🛠️ Development

### Setup
```bash
npm install
wrangler dev
```

### Deploy
```bash
# Staging
wrangler deploy --env staging

# Production
wrangler deploy --env production
```

### Database
```bash
# Create database
wrangler d1 create brainsait-metrics

# Run schema
wrangler d1 execute brainsait-metrics --file ./src/schema.sql

# Run migrations
wrangler d1 execute brainsait-metrics --file ./src/migrations.sql

# Query database
wrangler d1 execute brainsait-metrics --command "SELECT * FROM agents"
```

## 🔐 Authentication

Currently using CORS headers for open access. Add authentication:

```typescript
const token = request.headers.get('Authorization')?.split(' ')[1];
if (!token || !validateToken(token)) {
  return new Response('Unauthorized', { status: 401 });
}
```

## 📊 Monitoring

Enable Cloudflare analytics:
- Real Logs via `wrangler tail`
- Performance metrics
- Error tracking
- Request distribution

```bash
wrangler tail --format json
```

## 🚀 Deployment

### Step 1: Create Resources
```bash
# KV Namespaces
wrangler kv:namespace create "METRICS_STORE"
wrangler kv:namespace create "AGENT_CACHE"
wrangler kv:namespace create "CONFIG_STORE"

# R2 Bucket
wrangler r2 bucket create brainsait-files

# D1 Database
wrangler d1 create brainsait-metrics
```

### Step 2: Update wrangler.toml
Update with actual resource IDs from step 1

### Step 3: Deploy
```bash
npm install
wrangler deploy
```

### Step 4: Add Domain
In Cloudflare Dashboard:
- Add route: `api.elfadil.com/*` → Worker

## 📈 Performance

- **Cold Start**: < 100ms
- **Cache Hit**: < 10ms
- **D1 Query**: 50-100ms
- **P99 Response**: < 500ms

## 🔧 Configuration

Update thresholds in `config` table:

```sql
SELECT * FROM config;
-- cognitive_load_warning: 70
-- cognitive_load_critical: 85
-- performance_warning: 60
-- engagement_low: 0.5
```

## 📞 Support

For issues or questions:
1. Check `wrangler tail` logs
2. Review Cloudflare Dashboard
3. Check worker performance metrics

## 📝 Version

API Version: 1.0.0
Worker Runtime: nodejs_compat
Last Updated: 2026-01-04
