// ⚠️ DEVELOPMENT SEED DATA ONLY - Do not use in production
// This data is for testing and demonstration purposes
import { PrismaClient } from '@prisma/client';

export async function seedMockTests(prisma: PrismaClient) {
  console.log('🌱 Seeding Mock Tests...');
  
  const exams = await prisma.exam.findMany();
  const subjects = await prisma.subject.findMany();
  const questions = await prisma.question.findMany();

  const getExam = (slug: string) => exams.find(e => e.slug === slug);
  const getSubject = (examSlug: string, subjectSlug: string) => subjects.find(s => s.examId === getExam(examSlug)?.id && s.slug === subjectSlug);

  const mockTests = [
    { name: 'GATE CSE Full Length Mock 1', slug: 'gate-cse-full-1', examSlug: 'gate-cse', duration: 180, totalMarks: 100, totalQuestions: 60, isFree: true, isPublished: true },
    { name: 'GATE CSE Mini Mock - DSA', slug: 'gate-cse-dsa-mini', examSlug: 'gate-cse', duration: 40, totalMarks: 30, totalQuestions: 20, isFree: true, isPublished: true },
    { name: 'JEE Main Full Mock 1', slug: 'jee-main-full-1', examSlug: 'jee-main', duration: 180, totalMarks: 300, totalQuestions: 75, isFree: true, isPublished: true },
    { name: 'JEE Main Physics Practice Test', slug: 'jee-main-physics-practice', examSlug: 'jee-main', duration: 45, totalMarks: 100, totalQuestions: 25, isFree: true, isPublished: true },
    { name: 'NEET Biology Test', slug: 'neet-bio-test', examSlug: 'neet', duration: 45, totalMarks: 180, totalQuestions: 45, isFree: true, isPublished: true },
    { name: 'SSC CGL Reasoning Test', slug: 'ssc-cgl-reasoning', examSlug: 'ssc-cgl', duration: 30, totalMarks: 50, totalQuestions: 25, isFree: true, isPublished: true }
  ];

  for (const mt of mockTests) {
    const exam = getExam(mt.examSlug);
    if (!exam) continue;

    const test = await prisma.mockTest.upsert({
      where: { slug: mt.slug },
      update: {
        name: mt.name, duration: mt.duration, totalMarks: mt.totalMarks, totalQuestions: mt.totalQuestions,
        isFree: mt.isFree, isPublished: mt.isPublished, randomizeOptions: true, showExplanation: true
      },
      create: {
        name: mt.name, slug: mt.slug, examId: exam.id, duration: mt.duration, totalMarks: mt.totalMarks, totalQuestions: mt.totalQuestions,
        isFree: mt.isFree, isPublished: mt.isPublished, randomizeOptions: true, showExplanation: true
      }
    });

    // Create a generic section
    const section = await prisma.mockTestSection.create({
      data: {
        testId: test.id,
        name: 'General Section',
        questionsCount: mt.totalQuestions
      }
    });

    // Assign questions belonging to this exam
    const examQuestions = questions.filter(q => q.examId === exam.id);
    const selectedQuestions = examQuestions.slice(0, mt.totalQuestions);

    for (let i = 0; i < selectedQuestions.length; i++) {
      await prisma.mockTestQuestion.create({
        data: {
          sectionId: section.id,
          questionId: selectedQuestions[i].id,
          order: i + 1
        }
      });
    }
  }

  console.log('✅ Mock Tests seeded successfully.');
}
