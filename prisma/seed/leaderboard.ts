// ⚠️ DEVELOPMENT SEED DATA ONLY - Do not use in production
// This data is for testing and demonstration purposes
import { PrismaClient, LeaderboardPeriod } from '@prisma/client';

export async function seedLeaderboard(prisma: PrismaClient) {
  console.log('🌱 Seeding Leaderboard...');
  
  const users = await prisma.user.findMany({
    where: { role: 'USER' }
  });

  if (users.length === 0) return;

  const periods = [
    { period: LeaderboardPeriod.DAILY, key: new Date().toISOString().split('T')[0] },
    { period: LeaderboardPeriod.WEEKLY, key: `2026-W34` }, // Just an example weekly key
    { period: LeaderboardPeriod.MONTHLY, key: `2026-08` },
    { period: LeaderboardPeriod.ALL_TIME, key: 'all' },
  ];

  for (const p of periods) {
    for (const user of users) {
      // Generate some random score based on their xp
      const multiplier = p.period === 'ALL_TIME' ? 1 : p.period === 'MONTHLY' ? 0.3 : p.period === 'WEEKLY' ? 0.1 : 0.02;
      const points = Math.floor(user.xp * multiplier);
      const accuracy = 60 + Math.random() * 35; // 60-95%
      
      await prisma.leaderboardEntry.upsert({
        where: {
          userId_period_periodKey: {
            userId: user.id,
            period: p.period,
            periodKey: p.key
          }
        },
        update: { points, accuracy, score: points },
        create: {
          userId: user.id,
          period: p.period,
          periodKey: p.key,
          points,
          accuracy,
          score: points,
          testsCompleted: Math.floor(points / 50),
          questionsAttempted: Math.floor(points / 5)
        }
      });
    }
  }

  console.log('✅ Leaderboard seeded successfully.');
}
