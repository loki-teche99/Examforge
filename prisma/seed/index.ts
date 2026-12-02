// ⚠️ DEVELOPMENT SEED DATA ONLY - Do not use in production
// This data is for testing and demonstration purposes
import { PrismaClient } from '@prisma/client';
import { seedCategories } from './categories';
import { seedExams } from './exams';
import { seedSubjects } from './subjects';
import { seedTopics } from './topics';
import { seedSubtopics } from './subtopics';
import { seedQuestions } from './questions';
import { seedMockTests } from './mock-tests';
import { seedAchievements } from './achievements';
import { seedUsers } from './users';
import { seedLeaderboard } from './leaderboard';
import { seedDailyChallenges } from './daily-challenge';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Starting Database Seeding...');
  
  try {
    await seedCategories(prisma);
    await seedExams(prisma);
    await seedSubjects(prisma);
    await seedTopics(prisma);
    await seedSubtopics(prisma);
    await seedQuestions(prisma);
    await seedMockTests(prisma);
    await seedAchievements(prisma);
    await seedUsers(prisma);
    await seedLeaderboard(prisma);
    await seedDailyChallenges(prisma);
    
    console.log('🎉 Seeding completed successfully!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
