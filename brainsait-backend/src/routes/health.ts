import { Router } from 'itty-router';

const router = Router();

export const healthRouter = router
  .get('/', async (request: Request, env: any) => {
    return new Response(
      JSON.stringify({
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: env.ENVIRONMENT,
        version: '1.0.0',
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  })

  .post('/', async (request: Request, env: any) => {
    const data = await request.json();
    return new Response(
      JSON.stringify({
        status: 'ok',
        received: data,
        timestamp: new Date().toISOString(),
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  });
