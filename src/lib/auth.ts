import 'server-only';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import prisma from '@/lib/db';
import { SESSION_CONFIG, ROLES } from './constants';
import { AuthenticationError, AuthorizationError } from './errors';

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  role: 'USER' | 'MODERATOR' | 'ADMIN' | 'SUPER_ADMIN';
  avatarUrl: string | null;
  level: number;
  xp: number;
  currentStreak: number;
  longestStreak: number;
  isVerified: boolean;
  isActive: boolean;
}

export interface SessionData {
  id: string;
  userId: string;
  expiresAt: Date;
  user: SessionUser;
}

export async function createSession(userId: string, req?: Request): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date(Date.now() + SESSION_CONFIG.EXPIRY_DAYS * 24 * 60 * 60 * 1000);

  let ipAddress: string | null = null;
  let userAgent: string | null = null;

  if (req) {
    ipAddress = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
                req.headers.get('x-real-ip') || null;
    userAgent = req.headers.get('user-agent') || null;
  }

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      ipAddress,
      userAgent,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set('examforge-session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_CONFIG.EXPIRY_DAYS * 24 * 60 * 60,
  });

  return token;
}

export async function getSession(): Promise<SessionData | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('examforge-session')?.value;
    if (!token) return null;

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            displayName: true,
            role: true,
            avatarUrl: true,
            level: true,
            xp: true,
            currentStreak: true,
            longestStreak: true,
            isVerified: true,
            isActive: true,
          },
        },
      },
    });

    if (!session) return null;

    // Check if session has expired
    if (new Date() > session.expiresAt) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      return null;
    }

    if (!session.user || !session.user.isActive) {
      return null;
    }

    return {
      id: session.id,
      userId: session.userId,
      expiresAt: session.expiresAt,
      user: session.user,
    };
  } catch (error) {
    console.error('getSession error:', error);
    return null;
  }
}

export async function deleteSession(token?: string) {
  try {
    const cookieStore = await cookies();
    const tokenVal = token || cookieStore.get('examforge-session')?.value;
    if (tokenVal) {
      const tokenHash = crypto.createHash('sha256').update(tokenVal).digest('hex');
      await prisma.session.deleteMany({ where: { tokenHash } }).catch(() => {});
    }
    cookieStore.delete('examforge-session');
  } catch (error) {
    console.error('deleteSession error:', error);
  }
}

export async function deleteAllUserSessions(userId: string) {
  await prisma.session.deleteMany({ where: { userId } }).catch(() => {});
}

export async function requireAuth(): Promise<SessionData> {
  const session = await getSession();
  if (!session) {
    throw new AuthenticationError('Authentication required');
  }
  return session;
}

export async function requireRole(allowedRoles: Array<'USER' | 'MODERATOR' | 'ADMIN' | 'SUPER_ADMIN'>): Promise<SessionData> {
  const session = await requireAuth();
  const userRole = session.user.role;

  if (!allowedRoles.includes(userRole)) {
    throw new AuthorizationError(`Required role: ${allowedRoles.join(' or ')}`);
  }

  return session;
}

export function isAdmin(user: { role?: string } | null | undefined): boolean {
  if (!user) return false;
  return user.role === 'ADMIN' || user.role === 'SUPER_ADMIN';
}
