import 'server-only';
import { prisma } from '@/lib/db';

export async function checkAndGrantAchievements(userId: string) {
  const [user, testsCount, responsesCount, unlockedAchievements] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.testAttempt.count({ where: { userId, status: 'COMPLETED' } }),
    prisma.testResponse.count({ where: { userId, isCorrect: true } }),
    prisma.userAchievement.findMany({
      where: { userId },
      select: { achievementId: true },
    }),
  ]);

  if (!user) return [];

  const unlockedIds = new Set(unlockedAchievements.map((ua) => ua.achievementId));
  const allAchievements = await prisma.achievement.findMany({
    where: { isActive: true },
  });

  const newlyUnlocked = [];

  for (const ach of allAchievements) {
    if (unlockedIds.has(ach.id)) continue;

    const criteria = ach.criteria as any;
    let qualifies = false;

    if (criteria.type === 'tests_completed' && testsCount >= criteria.threshold) {
      qualifies = true;
    } else if (criteria.type === 'questions_solved' && responsesCount >= criteria.threshold) {
      qualifies = true;
    } else if (criteria.type === 'streak' && user.currentStreak >= criteria.threshold) {
      qualifies = true;
    }

    if (qualifies) {
      await prisma.userAchievement.create({
        data: {
          userId,
          achievementId: ach.id,
        },
      });

      if (ach.xpReward > 0) {
        await prisma.user.update({
          where: { id: userId },
          data: { xp: { increment: ach.xpReward } },
        });
      }

      newlyUnlocked.push(ach);
    }
  }

  return newlyUnlocked;
}

export async function getUserAchievements(userId: string) {
  const [allAchievements, userAchievements] = await Promise.all([
    prisma.achievement.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    }),
    prisma.userAchievement.findMany({
      where: { userId },
    }),
  ]);

  const unlockedMap = new Map(userAchievements.map((ua) => [ua.achievementId, ua.unlockedAt]));

  return allAchievements.map((ach) => ({
    id: ach.id,
    name: ach.name,
    slug: ach.slug,
    description: ach.description,
    icon: ach.icon,
    xpReward: ach.xpReward,
    isUnlocked: unlockedMap.has(ach.id),
    unlockedAt: unlockedMap.get(ach.id)?.toISOString() || null,
  }));
}

export async function getAchievementDefinitions() {
  return prisma.achievement.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' },
  });
}

export async function updateUserXp(userId: string, xpAmount: number) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { xp: { increment: xpAmount } },
    select: { xp: true, level: true },
  });

  const newLevel = Math.floor(Math.sqrt(user.xp / 100)) + 1;
  if (newLevel !== user.level) {
    await prisma.user.update({
      where: { id: userId },
      data: { level: newLevel },
    });
  }

  return user;
}
