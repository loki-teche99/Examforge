// ⚠️ DEVELOPMENT SEED DATA ONLY - Do not use in production
// This data is for testing and demonstration purposes
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

export async function seedUsers(prisma: PrismaClient) {
  console.log('🌱 Seeding Users...');
  
  const hash = await bcrypt.hash('Password@123', 10);
  const adminHash = await bcrypt.hash('Admin@123456', 10);

  const users = [
    { email: 'admin@examforge.com', displayName: 'Admin', role: Role.SUPER_ADMIN, passwordHash: adminHash, xp: 0, level: 1, currentStreak: 0 },
    { email: 'moderator@examforge.com', displayName: 'Moderator', role: Role.MODERATOR, passwordHash: hash, xp: 0, level: 1, currentStreak: 0 },
    { email: 'student1@example.com', displayName: 'Rahul Kumar', role: Role.USER, passwordHash: hash, xp: 1500, level: 5, currentStreak: 7 },
    { email: 'student2@example.com', displayName: 'Priya Sharma', role: Role.USER, passwordHash: hash, xp: 3200, level: 8, currentStreak: 14 },
    { email: 'student3@example.com', displayName: 'Amit Patel', role: Role.USER, passwordHash: hash, xp: 800, level: 3, currentStreak: 3 },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        displayName: user.displayName,
        role: user.role,
        xp: user.xp,
        level: user.level,
        currentStreak: user.currentStreak,
        passwordHash: user.passwordHash,
      },
      create: user,
    });
  }
  
  console.log('✅ Users seeded successfully.');
}
