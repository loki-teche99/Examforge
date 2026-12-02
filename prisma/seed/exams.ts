// ⚠️ DEVELOPMENT SEED DATA ONLY - Do not use in production
// This data is for testing and demonstration purposes
import { PrismaClient } from '@prisma/client';

export async function seedExams(prisma: PrismaClient) {
  console.log('🌱 Seeding Exams...');
  
  const engineering = await prisma.examCategory.findUnique({ where: { slug: 'engineering' } });
  const medical = await prisma.examCategory.findUnique({ where: { slug: 'medical' } });
  const government = await prisma.examCategory.findUnique({ where: { slug: 'government' } });

  if (!engineering || !medical || !government) throw new Error("Categories not found!");

  const exams = [
    {
      name: 'GATE Computer Science', slug: 'gate-cse', categoryId: engineering.id,
      conductingAuthority: 'IIT', isFeatured: true, isPublished: true,
      description: 'Graduate Aptitude Test in Engineering for CS and IT',
      eligibility: 'B.Tech/BE in relevant discipline', examPattern: '65 questions, 100 marks, 180 mins'
    },
    {
      name: 'GATE Electronics', slug: 'gate-ece', categoryId: engineering.id,
      conductingAuthority: 'IIT', isFeatured: true, isPublished: true,
      description: 'Graduate Aptitude Test in Engineering for ECE',
      eligibility: 'B.Tech/BE in relevant discipline', examPattern: '65 questions, 100 marks, 180 mins'
    },
    {
      name: 'JEE Main', slug: 'jee-main', categoryId: engineering.id,
      conductingAuthority: 'NTA', isFeatured: true, isPublished: true,
      description: 'Joint Entrance Examination for Undergraduate Engineering Programs',
      eligibility: '12th Standard with Physics, Chemistry, Math', examPattern: '75 questions, 300 marks, 180 mins'
    },
    {
      name: 'JEE Advanced', slug: 'jee-advanced', categoryId: engineering.id,
      conductingAuthority: 'IIT', isFeatured: false, isPublished: true,
      description: 'Joint Entrance Examination Advanced for IIT Admissions',
      eligibility: 'Top 2.5 lakh rank in JEE Main', examPattern: 'Two papers, variable pattern'
    },
    {
      name: 'EAMCET', slug: 'eamcet', categoryId: engineering.id,
      conductingAuthority: 'State Board', isFeatured: false, isPublished: true,
      description: 'Engineering, Agriculture and Medical Common Entrance Test',
      eligibility: '12th Standard', examPattern: '160 questions, 160 marks, 180 mins'
    },
    {
      name: 'NEET', slug: 'neet', categoryId: medical.id,
      conductingAuthority: 'NTA', isFeatured: true, isPublished: true,
      description: 'National Eligibility cum Entrance Test for Medical',
      eligibility: '12th Standard with PCB', examPattern: '200 questions, 720 marks, 200 mins'
    },
    {
      name: 'SSC CGL', slug: 'ssc-cgl', categoryId: government.id,
      conductingAuthority: 'SSC', isFeatured: true, isPublished: true,
      description: 'Staff Selection Commission Combined Graduate Level',
      eligibility: 'Bachelor Degree', examPattern: 'Tier 1: 100 questions, 200 marks, 60 mins'
    },
    {
      name: 'SSC CHSL', slug: 'ssc-chsl', categoryId: government.id,
      conductingAuthority: 'SSC', isFeatured: false, isPublished: true,
      description: 'Staff Selection Commission Combined Higher Secondary Level',
      eligibility: '12th Standard', examPattern: 'Tier 1: 100 questions, 200 marks, 60 mins'
    },
    {
      name: 'IBPS PO', slug: 'ibps-po', categoryId: government.id,
      conductingAuthority: 'IBPS', isFeatured: false, isPublished: true,
      description: 'Institute of Banking Personnel Selection Probationary Officer',
      eligibility: 'Bachelor Degree', examPattern: 'Prelims: 100 questions, 100 marks, 60 mins'
    },
    {
      name: 'UPSC CSE', slug: 'upsc-cse', categoryId: government.id,
      conductingAuthority: 'UPSC', isFeatured: false, isPublished: true,
      description: 'Civil Services Examination',
      eligibility: 'Bachelor Degree', examPattern: 'Prelims: 2 papers, 400 marks'
    }
  ];

  for (const exam of exams) {
    await prisma.exam.upsert({
      where: { slug: exam.slug },
      update: exam,
      create: exam,
    });
  }
  
  console.log('✅ Exams seeded successfully.');
}
