import 'server-only';
import { prisma } from '@/lib/db';

export async function registerUser(email: string, passwordHash: string, displayName: string) {
  return prisma.user.create({
    data: { email, passwordHash, displayName }
  });
}

export async function loginUser(email: string, passwordHash: string) {
  return prisma.user.findFirst({
    where: { email, passwordHash }
  });
}

export async function logoutUser(sessionId: string) {
  return prisma.session.delete({ where: { id: sessionId } });
}

export async function requestPasswordReset(email: string) {
  // Generate token and email
}

export async function resetPassword(token: string, newPasswordHash: string) {
  // Reset logic
}

export async function verifyEmail(token: string) {
  // Verify logic
}

export async function changePassword(userId: string, currentHash: string, newHash: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newHash }
  });
}

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

export async function updateProfile(userId: string, data: any) {
  return prisma.user.update({
    where: { id: userId },
    data
  });
}

export async function deleteAccount(userId: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { isActive: false }
  });
}

export async function getUserSessions(userId: string) {
  return prisma.session.findMany({ where: { userId } });
}

export async function revokeSession(userId: string, sessionId: string) {
  return prisma.session.delete({ where: { id: sessionId, userId } });
}
