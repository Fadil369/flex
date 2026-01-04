import { Router } from 'itty-router';

const router = Router();

interface AgentData {
  agentId: string;
  name: string;
  email: string;
  department: string;
}

export const agentsRouter = router
  // GET /agents - list all agents
  .get('/', async (request: Request, env: any) => {
    const agents = await env.DB.prepare(
      `SELECT * FROM agents ORDER BY created_at DESC`
    )
      .all();

    return new Response(JSON.stringify(agents.results), {
      headers: { 'Content-Type': 'application/json' },
    });
  })

  // POST /agents - create new agent
  .post('/', async (request: Request, env: any) => {
    const data = (await request.json()) as AgentData;

    const result = await env.DB.prepare(
      `INSERT INTO agents (agent_id, name, email, department, created_at) 
       VALUES (?, ?, ?, ?, ?) RETURNING *`
    )
      .bind(
        data.agentId,
        data.name,
        data.email,
        data.department,
        new Date().toISOString()
      )
      .first();

    return new Response(JSON.stringify(result), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  })

  // GET /agents/:agentId - get agent details
  .get('/:agentId', async (request: Request, env: any) => {
    const { agentId } = request.params;

    const agent = await env.DB.prepare(
      `SELECT * FROM agents WHERE agent_id = ?`
    )
      .bind(agentId)
      .first();

    if (!agent) {
      return new Response(JSON.stringify({ error: 'Not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Get latest metrics
    const metrics = await env.DB.prepare(
      `SELECT * FROM agent_metrics 
       WHERE agent_id = ? 
       ORDER BY created_at DESC 
       LIMIT 1`
    )
      .bind(agentId)
      .first();

    return new Response(
      JSON.stringify({ agent, latestMetrics: metrics }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  })

  // PUT /agents/:agentId - update agent
  .put('/:agentId', async (request: Request, env: any) => {
    const { agentId } = request.params;
    const data = (await request.json()) as Partial<AgentData>;

    const result = await env.DB.prepare(
      `UPDATE agents 
       SET name = COALESCE(?, name),
           email = COALESCE(?, email),
           department = COALESCE(?, department),
           updated_at = ?
       WHERE agent_id = ?
       RETURNING *`
    )
      .bind(
        data.name || null,
        data.email || null,
        data.department || null,
        new Date().toISOString(),
        agentId
      )
      .first();

    if (!result) {
      return new Response(JSON.stringify({ error: 'Not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify(result), {
      headers: { 'Content-Type': 'application/json' },
    });
  })

  // DELETE /agents/:agentId - delete agent
  .delete('/:agentId', async (request: Request, env: any) => {
    const { agentId } = request.params;

    await env.DB.prepare(
      `DELETE FROM agents WHERE agent_id = ?`
    )
      .bind(agentId)
      .run();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
