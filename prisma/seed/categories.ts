// ⚠️ DEVELOPMENT SEED DATA ONLY - Do not use in production
// This data is for testing and demonstration purposes
import { PrismaClient } from '@prisma/client';

export async function seedCategories(prisma: PrismaClient) {
  console.log('🌱 Seeding Categories...');
  
  const categories = [
    { name: 'Engineering', slug: 'engineering', icon: '⚙️', description: 'Engineering entrance exams', order: 1 },
    { name: 'Medical', slug: 'medical', icon: '🏥', description: 'Medical entrance exams', order: 2 },
    { name: 'Government', slug: 'government', icon: '🏛️', description: 'Government job exams', order: 3 },
    { name: 'University', slug: 'university', icon: '🎓', description: 'University admissions', order: 4 },
  ];

  for (const cat of categories) {
    await prisma.examCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }
  
  console.log('✅ Categories seeded successfully.');
}
