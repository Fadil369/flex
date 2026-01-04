export class MetricsAggregator {
  state: DurableObjectState;
  env: any;

  constructor(state: DurableObjectState, env: any) {
    this.state = state;
    this.env = env;
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === 'POST' && url.pathname === '/aggregate') {
      return this.aggregate(request);
    }

    if (request.method === 'GET' && url.pathname === '/stats') {
      return this.getStats();
    }

    return new Response('Not Found', { status: 404 });
  }

  async aggregate(request: Request): Promise<Response> {
    const data = await request.json() as any;
    const storage = this.state.storage;

    // Get or initialize metrics
    let metrics: any = await storage.get('current-metrics');
    if (!metrics) {
      metrics = {
        totalRequests: 0,
        totalAgents: 0,
        avgScore: 0,
        peakLoad: 0,
      };
    }

    // Update metrics
    metrics.totalRequests += data.requests || 0;
    metrics.totalAgents = Math.max(metrics.totalAgents, data.agents || 0);
    metrics.avgScore = (metrics.avgScore + data.score) / 2;
    metrics.peakLoad = Math.max(metrics.peakLoad, data.load || 0);
    metrics.lastUpdated = new Date().toISOString();

    // Save back
    await storage.put('current-metrics', metrics);

    return new Response(JSON.stringify(metrics), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async getStats(): Promise<Response> {
    const metrics = await this.state.storage.get('current-metrics');
    return new Response(JSON.stringify(metrics || {}), {
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
