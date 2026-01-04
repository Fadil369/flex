import { Router } from 'itty-router';

const router = Router();

interface MetricsData {
  agentId: string;
  score: number;
  complexity: string;
  engagement: string;
  cognitiveLoad: number;
  timestamp: string;
}

export const metricsRouter = router
  // GET /metrics - list all metrics
  .get('/', async (request: Request, env: any) => {
    const metrics = await env.METRICS_STORE.list();
    return new Response(JSON.stringify(metrics), {
      headers: { 'Content-Type': 'application/json' },
    });
  })

  // POST /metrics - save agent metrics
  .post('/', async (request: Request, env: any) => {
    const data = (await request.json()) as MetricsData;
    const key = `metrics:${data.agentId}:${Date.now()}`;

    await env.METRICS_STORE.put(key, JSON.stringify(data), {
      expirationTtl: 604800, // 7 days
    });

    // Also update cache
    const cacheKey = `cache:${data.agentId}`;
    await env.AGENT_CACHE.put(cacheKey, JSON.stringify(data), {
      expirationTtl: 300, // 5 minutes
    });

    // Store in D1
    await env.DB.prepare(
      `INSERT INTO agent_metrics 
       (agent_id, score, complexity, engagement, cognitive_load, created_at) 
       VALUES (?, ?, ?, ?, ?, ?)`
    )
      .bind(
        data.agentId,
        data.score,
        data.complexity,
        data.engagement,
        data.cognitiveLoad,
        new Date().toISOString()
      )
      .run();

    return new Response(
      JSON.stringify({ success: true, key }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  })

  // GET /metrics/:agentId - get agent's latest metrics
  .get('/:agentId', async (request: Request, env: any) => {
    const { agentId } = request.params;

    // Try cache first
    const cached = await env.AGENT_CACHE.get(`cache:${agentId}`);
    if (cached) {
      return new Response(cached, {
        headers: { 'Content-Type': 'application/json', 'X-Cache': 'HIT' },
      });
    }

    // Get from D1
    const result = await env.DB.prepare(
      `SELECT * FROM agent_metrics 
       WHERE agent_id = ? 
       ORDER BY created_at DESC 
       LIMIT 1`
    )
      .bind(agentId)
      .first();

    if (!result) {
      return new Response(JSON.stringify({ error: 'Not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Cache it
    await env.AGENT_CACHE.put(
      `cache:${agentId}`,
      JSON.stringify(result),
      { expirationTtl: 300 }
    );

    return new Response(JSON.stringify(result), {
      headers: { 'Content-Type': 'application/json', 'X-Cache': 'MISS' },
    });
  })

  // GET /metrics/:agentId/history - get agent's metrics history
  .get('/:agentId/history', async (request: Request, env: any) => {
    const { agentId } = request.params;
    const limit = new URL(request.url).searchParams.get('limit') || '100';

    const results = await env.DB.prepare(
      `SELECT * FROM agent_metrics 
       WHERE agent_id = ? 
       ORDER BY created_at DESC 
       LIMIT ?`
    )
      .bind(agentId, limit)
      .all();

    return new Response(JSON.stringify(results.results), {
      headers: { 'Content-Type': 'application/json' },
    });
  })

  // DELETE /metrics/:agentId - delete agent metrics
  .delete('/:agentId', async (request: Request, env: any) => {
    const { agentId } = request.params;

    // Delete from cache
    await env.AGENT_CACHE.delete(`cache:${agentId}`);

    // Delete from D1
    await env.DB.prepare(
      `DELETE FROM agent_metrics WHERE agent_id = ?`
    )
      .bind(agentId)
      .run();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
