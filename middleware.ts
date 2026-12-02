import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require authentication
const protectedRoutes = [
  '/dashboard',
  '/profile',
  '/settings',
  '/bookmarks',
  '/notifications',
];

// Routes that require admin access
const adminRoutes = ['/admin'];

// Routes that should not be accessible when authenticated
const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password'];

// Rate limit tracking (in-memory, per-instance)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function getRateLimitKey(ip: string, path: string): string {
  if (path.startsWith('/api/auth')) return `auth:${ip}`;
  if (path.startsWith('/api/search')) return `search:${ip}`;
  if (path.startsWith('/api/admin')) return `admin:${ip}`;
  return `general:${ip}`;
}

function getRateLimitConfig(path: string): { maxRequests: number; windowMs: number } {
  if (path.startsWith('/api/auth/login') || path.startsWith('/api/auth/register')) {
    return { maxRequests: 5, windowMs: 60000 }; // 5 per minute
  }
  if (path.startsWith('/api/auth/forgot-password')) {
    return { maxRequests: 3, windowMs: 3600000 }; // 3 per hour
  }
  if (path.startsWith('/api/search')) {
    return { maxRequests: 30, windowMs: 60000 }; // 30 per minute
  }
  if (path.startsWith('/api/tests') && path.includes('/submit')) {
    return { maxRequests: 3, windowMs: 60000 }; // 3 per minute
  }
  if (path.startsWith('/api/upload')) {
    return { maxRequests: 10, windowMs: 60000 }; // 10 per minute
  }
  if (path.startsWith('/api/admin')) {
    return { maxRequests: 60, windowMs: 60000 }; // 60 per minute
  }
  return { maxRequests: 60, windowMs: 60000 }; // 60 per minute default
}

function checkRateLimit(key: string, config: { maxRequests: number; windowMs: number }): {
  success: boolean;
  remaining: number;
  resetAt: number;
} {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + config.windowMs });
    return { success: true, remaining: config.maxRequests - 1, resetAt: now + config.windowMs };
  }

  if (entry.count >= config.maxRequests) {
    return { success: false, remaining: 0, resetAt: entry.resetTime };
  }

  entry.count++;
  return { success: true, remaining: config.maxRequests - entry.count, resetAt: entry.resetTime };
}

// Clean up expired rate limit entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitMap.entries()) {
    if (now > entry.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}, 60000); // Clean every minute

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('examforge-session')?.value;

  // Security headers for all responses
  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=()'
  );

  // Rate limiting for API routes
  if (pathname.startsWith('/api/')) {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
               request.headers.get('x-real-ip') || 
               '127.0.0.1';
    const key = getRateLimitKey(ip, pathname);
    const config = getRateLimitConfig(pathname);
    const result = checkRateLimit(key, config);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil((result.resetAt - Date.now()) / 1000)),
            'X-RateLimit-Limit': String(config.maxRequests),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(result.resetAt),
          },
        }
      );
    }

    response.headers.set('X-RateLimit-Limit', String(config.maxRequests));
    response.headers.set('X-RateLimit-Remaining', String(result.remaining));
    response.headers.set('X-RateLimit-Reset', String(result.resetAt));
  }

  // Protected routes - redirect to login if no session
  if (protectedRoutes.some((route) => pathname.startsWith(route))) {
    if (!sessionCookie) {
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    }
  }

  // Admin routes - redirect to login if no session
  // Note: actual role check happens server-side in admin layout
  if (adminRoutes.some((route) => pathname.startsWith(route))) {
    if (!sessionCookie) {
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    }
  }

  // Auth routes - redirect to dashboard if already authenticated
  if (authRoutes.some((route) => pathname === route || pathname.startsWith(route + '/'))) {
    if (sessionCookie) {
      const url = request.nextUrl.clone();
      url.pathname = '/dashboard';
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|images|uploads|robots.txt|sitemap.xml).*)',
  ],
};
