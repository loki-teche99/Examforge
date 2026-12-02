import 'server-only';
import { prisma } from '@/lib/db';
import type { NotificationType } from '@prisma/client';

export async function getUserNotifications(userId: string, page: number = 1) {
  const skip = (page - 1) * 20;
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    skip,
    take: 20,
  });
}

export async function getUnreadCount(userId: string) {
  return prisma.notification.count({
    where: { userId, isRead: false },
  });
}

export async function markAsRead(userId: string, notificationId: string) {
  return prisma.notification.updateMany({
    where: { id: notificationId, userId },
    data: { isRead: true },
  });
}

export async function markAllAsRead(userId: string) {
  return prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}

export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  link?: string
) {
  return prisma.notification.create({
    data: { userId, type, title, message, link },
  });
}

export async function createBulkNotification(
  userIds: string[],
  type: NotificationType,
  title: string,
  message: string,
  link?: string
) {
  const data = userIds.map((userId) => ({ userId, type, title, message, link }));
  return prisma.notification.createMany({ data });
}

export async function deleteOldNotifications(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return prisma.notification.deleteMany({
    where: { createdAt: { lt: date } },
  });
}
