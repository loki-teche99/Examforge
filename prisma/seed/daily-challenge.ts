// ⚠️ DEVELOPMENT SEED DATA ONLY - Do not use in production
// This data is for testing and demonstration purposes
import { PrismaClient } from '@prisma/client';

export async function seedDailyChallenges(prisma: PrismaClient) {
  console.log('🌱 Seeding Daily Challenges...');
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const existing = await prisma.dailyChallenge.findUnique({
    where: { date: today }
  });

  if (!existing) {
    const challenge = await prisma.dailyChallenge.create({
      data: {
        date: today,
        title: `Daily Challenge - ${today.toDateString()}`,
        isActive: true,
      }
    });

    const questions = await prisma.question.findMany({
      where: { status: 'PUBLISHED' },
      take: 10
    });

    for (let i = 0; i < questions.length; i++) {
      await prisma.dailyChallengeQuestion.create({
        data: {
          challengeId: challenge.id,
          questionId: questions[i].id,
          order: i + 1
        }
      });
    }
  }

  console.log('✅ Daily Challenges seeded successfully.');
}
