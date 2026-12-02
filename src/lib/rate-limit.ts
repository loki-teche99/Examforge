import { RATE_LIMIT_CONFIG } from './constants';

interface RateLimitInfo {
  count: number;
  resetTime: number;
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetAt: Date;
}

export class RateLimiter {
  private store: Map<string, RateLimitInfo>;
  private maxRequests: number;
  private windowMs: number;

  constructor(maxRequests: number, windowMs: number) {
    this.store = new Map();
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;

    // Cleanup interval
    setInterval(() => this.clean(), Math.max(windowMs, 60000)).unref();
  }

  check(key: string): RateLimitResult {
    const now = Date.now();
    let info = this.store.get(key);

    if (!info || now > info.resetTime) {
      info = { count: 0, resetTime: now + this.windowMs };
    }

    info.count++;
    this.store.set(key, info);

    const remaining = Math.max(0, this.maxRequests - info.count);
    const success = info.count <= this.maxRequests;

    return {
      success,
      remaining,
      resetAt: new Date(info.resetTime),
    };
  }

  clean(): void {
    const now = Date.now();
    for (const [key, info] of this.store.entries()) {
      if (now > info.resetTime) {
        this.store.delete(key);
      }
    }
  }
}

export const authLimiter = new RateLimiter(RATE_LIMIT_CONFIG.AUTH.maxRequests, RATE_LIMIT_CONFIG.AUTH.windowMs);
export const searchLimiter = new RateLimiter(RATE_LIMIT_CONFIG.SEARCH.maxRequests, RATE_LIMIT_CONFIG.SEARCH.windowMs);
export const generalLimiter = new RateLimiter(RATE_LIMIT_CONFIG.GENERAL.maxRequests, RATE_LIMIT_CONFIG.GENERAL.windowMs);
export const testSubmitLimiter = new RateLimiter(RATE_LIMIT_CONFIG.TEST_SUBMIT.maxRequests, RATE_LIMIT_CONFIG.TEST_SUBMIT.windowMs);
export const uploadLimiter = new RateLimiter(RATE_LIMIT_CONFIG.UPLOAD.maxRequests, RATE_LIMIT_CONFIG.UPLOAD.windowMs);
