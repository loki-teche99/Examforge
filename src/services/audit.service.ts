import 'server-only';
import { prisma } from '@/lib/db';

export async function logAction(userId: string, action: string, targetType: string, targetId: string, details: any, ipAddress: string) {
  return prisma.auditLog.create({
    data: { userId, action, targetType, targetId, details, ipAddress }
  });
}

export async function getAuditLogs(filters: any, page = 1) {
  const skip = (page - 1) * 20;
  return prisma.auditLog.findMany({
    where: filters,
    skip,
    take: 20
  });
}
