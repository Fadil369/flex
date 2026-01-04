/**
 * Middleware Stack for BrainSAIT Worker
 * Request/response processing, logging, security, performance
 */

import { Request } from '@cloudflare/workers-types';

// ============================================
// REQUEST LOGGING MIDDLEWARE
// ============================================

export async function logRequest(request: Request) {
  const startTime = Date.now();
  const url = new URL(request.url);
  const method = request.method;
  const path = url.pathname;
  
  console.log(`[${new Date().toISOString()}] ${method} ${path}`);
  
  return { startTime, method, path };
}

export function logResponse(
  status: number,
  startTime: number,
  method: string,
  path: string
) {
  const duration = Date.now() - startTime;
  const level = status >= 500 ? 'ERROR' : status >= 400 ? 'WARN' : 'INFO';
  
  console.log(
    `[${level}] ${method} ${path} - ${status} (${duration}ms)`
  );
}

// ============================================
// SECURITY HEADERS MIDDLEWARE
// ============================================

export function addSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  
  // Security headers
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('X-XSS-Protection', '1; mode=block');
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  headers.set('Content-Security-Policy', "default-src 'self'");
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Performance headers
  headers.set('Cache-Control', 'public, max-age=300');
  headers.set('ETag', generateETag());
  
  // Compression
  headers.set('Vary', 'Accept-Encoding');
  
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function generateETag(): string {
  return `"${Date.now().toString(36)}"`;
}

// ============================================
// CORS MIDDLEWARE
// ============================================

export function handleCors(request: Request): Response | null {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400',
      },
    });
  }
  return null;
}

export function addCorsHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

// ============================================
// REQUEST VALIDATION MIDDLEWARE
// ============================================

export function validateContentType(request: Request): boolean {
  if (['POST', 'PUT'].includes(request.method)) {
    const contentType = request.headers.get('Content-Type');
    return contentType?.includes('application/json') || false;
  }
  return true;
}

export function validateRequestSize(
  request: Request,
  maxSize: number = 1024 * 100
): boolean {
  const contentLength = request.headers.get('Content-Length');
  if (!contentLength) return true;
  return parseInt(contentLength) <= maxSize;
}

// ============================================
// RATE LIMITING MIDDLEWARE
// ============================================

export class RateLimiter {
  constructor(private kv: KVNamespace, private limit: number = 100) {}
  
  async checkLimit(key: string, windowSeconds: number = 60): Promise<boolean> {
    const count = await this.kv.get(`ratelimit:${key}`);
    const current = parseInt(count || '0');
    
    if (current >= this.limit) {
      return false;
    }
    
    await this.kv.put(
      `ratelimit:${key}`,
      String(current + 1),
      { expirationTtl: windowSeconds }
    );
    
    return true;
  }
}

// ============================================
// CACHING MIDDLEWARE
// ============================================

export async function getCachedResponse(
  kv: KVNamespace,
  key: string
): Promise<Response | null> {
  const cached = await kv.get(key);
  if (!cached) return null;
  
  return new Response(cached, {
    headers: {
      'Content-Type': 'application/json',
      'X-Cache': 'HIT',
    },
  });
}

export async function setCachedResponse(
  kv: KVNamespace,
  key: string,
  value: string,
  ttl: number = 300
): Promise<void> {
  await kv.put(key, value, { expirationTtl: ttl });
}

// ============================================
// ERROR HANDLING MIDDLEWARE
// ============================================

export function createErrorResponse(
  status: number,
  message: string,
  details?: any
): Response {
  const body = JSON.stringify({
    error: true,
    status,
    message,
    timestamp: new Date().toISOString(),
    ...(details && { details }),
  });
  
  return new Response(body, {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

// ============================================
// REQUEST CONTEXT MIDDLEWARE
// ============================================

export interface RequestContext {
  method: string;
  path: string;
  query: Record<string, string>;
  ip: string;
  userAgent: string;
  timestamp: Date;
}

export function extractContext(request: Request): RequestContext {
  const url = new URL(request.url);
  const query: Record<string, string> = {};
  
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });
  
  return {
    method: request.method,
    path: url.pathname,
    query,
    ip: request.headers.get('CF-Connecting-IP') || 'unknown',
    userAgent: request.headers.get('User-Agent') || 'unknown',
    timestamp: new Date(),
  };
}

export default {
  logRequest,
  logResponse,
  addSecurityHeaders,
  handleCors,
  addCorsHeaders,
  validateContentType,
  validateRequestSize,
  RateLimiter,
  getCachedResponse,
  setCachedResponse,
  createErrorResponse,
  extractContext,
};
