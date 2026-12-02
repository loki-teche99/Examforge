// ⚠️ DEVELOPMENT SEED DATA ONLY - Do not use in production
// This data is for testing and demonstration purposes
import { PrismaClient } from '@prisma/client';

export async function seedAchievements(prisma: PrismaClient) {
  console.log('🌱 Seeding Achievements...');
  
  const achievements = [
    { name: 'First Test', slug: 'first-test', icon: '🎯', description: 'Complete your first mock test', xpReward: 50, criteria: { type: 'tests_completed', threshold: 1 } },
    { name: 'Question Starter', slug: 'questions-50', icon: '📝', description: 'Solve 50 questions', xpReward: 100, criteria: { type: 'questions_solved', threshold: 50 } },
    { name: 'Century', slug: 'questions-100', icon: '💯', description: 'Solve 100 questions', xpReward: 200, criteria: { type: 'questions_solved', threshold: 100 } },
    { name: 'Streak 3', slug: 'streak-3', icon: '🔥', description: 'Maintain a 3-day streak', xpReward: 75, criteria: { type: 'streak', threshold: 3 } },
    { name: 'Streak 7', slug: 'streak-7', icon: '🔥', description: 'Maintain a 7-day streak', xpReward: 150, criteria: { type: 'streak', threshold: 7 } },
    { name: 'Streak 30', slug: 'streak-30', icon: '💪', description: 'Maintain a 30-day streak', xpReward: 500, criteria: { type: 'streak', threshold: 30 } },
    { name: 'Perfect Score', slug: 'perfect-score', icon: '⭐', description: 'Get a perfect score in any test', xpReward: 300, criteria: { type: 'perfect_score', threshold: 1 } },
    { name: 'Speed Demon', slug: 'speed-demon', icon: '⚡', description: 'Complete a test in record time', xpReward: 100, criteria: { type: 'fast_completion', threshold: 1 } },
    { name: 'Knowledge Master', slug: 'questions-1000', icon: '🏆', description: 'Solve 1000 questions', xpReward: 1000, criteria: { type: 'questions_solved', threshold: 1000 } },
    { name: 'Test Warrior', slug: 'tests-10', icon: '⚔️', description: 'Complete 10 mock tests', xpReward: 250, criteria: { type: 'tests_completed', threshold: 10 } },
    { name: 'Dedicated Learner', slug: 'tests-50', icon: '🎓', description: 'Complete 50 mock tests', xpReward: 500, criteria: { type: 'tests_completed', threshold: 50 } },
    { name: 'Daily Challenger', slug: 'daily-5', icon: '📅', description: 'Complete 5 daily challenges', xpReward: 100, criteria: { type: 'daily_challenges', threshold: 5 } },
  ];

  for (const ach of achievements) {
    await prisma.achievement.upsert({
      where: { slug: ach.slug },
      update: ach,
      create: ach,
    });
  }
  
  console.log('✅ Achievements seeded successfully.');
}
