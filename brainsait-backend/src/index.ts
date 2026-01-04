import { Router } from 'itty-router';
import { MetricsAggregator } from './durable-objects/metrics';
import { metricsRouter } from './routes/metrics';
import { agentsRouter } from './routes/agents';
import { healthRouter } from './routes/health';

interface Env {
  METRICS_STORE: KVNamespace;
  AGENT_CACHE: KVNamespace;
  CONFIG_STORE: KVNamespace;
  FILES_BUCKET: R2Bucket;
  DB: D1Database;
  METRICS_AGGREGATOR: DurableObjectNamespace;
  ENVIRONMENT: string;
}

const router = Router<any, [Env]>();

// Health check endpoint
router.all('/health', healthRouter);

// Metrics endpoints
router.all('/metrics/*', metricsRouter);

// Agent endpoints
router.all('/agents/*', agentsRouter);

// CORS middleware
router.all('*', (request, env) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  return null;
});

// 404 handler
router.all('*', () => new Response('Not Found', { status: 404 }));

export default {
  fetch: (request: Request, env: Env, ctx: ExecutionContext) =>
    router.handle(request, env, ctx),
  scheduled: (event: ScheduledEvent, env: Env, ctx: ExecutionContext) =>
    handleScheduled(event, env, ctx),
};

export { MetricsAggregator };

// Scheduled handler (cron jobs)
async function handleScheduled(
  event: ScheduledEvent,
  env: Env,
  ctx: ExecutionContext
) {
  console.log('Cron job triggered at', new Date().toISOString());
  
  // Get all metrics from KV and aggregate
  const keys = await env.METRICS_STORE.list();
  const metrics = [];
  
  for (const key of keys.keys) {
    const data = await env.METRICS_STORE.get(key.name, 'json');
    if (data) metrics.push(data);
  }
  
  // Store aggregated metrics in DB
  if (metrics.length > 0) {
    await env.DB.prepare(
      `INSERT INTO metrics_archive (timestamp, data, count) VALUES (?, ?, ?)`
    )
      .bind(new Date().toISOString(), JSON.stringify(metrics), metrics.length)
      .run();
  }
  
  console.log(`Archived ${metrics.length} metrics`);
}
