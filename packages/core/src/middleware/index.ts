/**
 * Middleware for Slack bot requests
 * 
 * Provides reusable middleware for logging, error handling,
 * rate limiting, and request validation.
 */

import { Middleware, SlackEventMiddlewareArgs, AllMiddlewareArgs } from '@slack/bolt';

/**
 * Logging middleware - logs all incoming events
 */
export const loggingMiddleware: Middleware = async ({ context, next }) => {
  const startTime = Date.now();
  
  await next();
  
  const duration = Date.now() - startTime;
  console.log(`[${new Date().toISOString()}] Request processed in ${duration}ms`);
};

/**
 * Error handling middleware - catches and logs errors
 */
export const errorMiddleware: Middleware = async ({ next }) => {
  try {
    await next();
  } catch (error) {
    console.error('[ERROR]', error);
    throw error;
  }
};

/**
 * Rate limiting middleware - prevents abuse
 * Simple in-memory rate limiter (stateless per instance)
 */
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function createRateLimitMiddleware(
  maxRequests: number = 10,
  windowMs: number = 60000
): Middleware {
  return async ({ context, next }) => {
    const userId = context.userId || 'anonymous';
    const now = Date.now();
    
    let userLimit = rateLimitMap.get(userId);
    
    if (!userLimit || now > userLimit.resetAt) {
      userLimit = { count: 0, resetAt: now + windowMs };
      rateLimitMap.set(userId, userLimit);
    }
    
    userLimit.count++;
    
    if (userLimit.count > maxRequests) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }
    
    await next();
  };
}

/**
 * Slack signature verification is handled automatically by Bolt,
 * but this helper can be used for additional validation
 */
export function createAuthMiddleware(): Middleware {
  return async ({ context, next }) => {
    // Bolt handles signature verification automatically
    // Additional custom auth logic can be added here
    await next();
  };
}

export { Middleware };

