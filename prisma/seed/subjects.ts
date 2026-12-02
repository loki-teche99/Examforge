// ⚠️ DEVELOPMENT SEED DATA ONLY - Do not use in production
// This data is for testing and demonstration purposes
import { PrismaClient } from '@prisma/client';

export async function seedSubjects(prisma: PrismaClient) {
  console.log('🌱 Seeding Subjects...');
  
  const gateCse = await prisma.exam.findUnique({ where: { slug: 'gate-cse' } });
  const gateEce = await prisma.exam.findUnique({ where: { slug: 'gate-ece' } });
  const jeeMain = await prisma.exam.findUnique({ where: { slug: 'jee-main' } });
  const neet = await prisma.exam.findUnique({ where: { slug: 'neet' } });
  const sscCgl = await prisma.exam.findUnique({ where: { slug: 'ssc-cgl' } });

  if (!gateCse || !gateEce || !jeeMain || !neet || !sscCgl) throw new Error("Exams not found!");

  const subjects = [
    // GATE CSE
    { name: 'Data Structures & Algorithms', slug: 'dsa', examId: gateCse.id },
    { name: 'Programming & C', slug: 'programming', examId: gateCse.id },
    { name: 'Database Management Systems', slug: 'dbms', examId: gateCse.id },
    { name: 'Operating Systems', slug: 'os', examId: gateCse.id },
    { name: 'Computer Networks', slug: 'cn', examId: gateCse.id },
    { name: 'Theory of Computation', slug: 'toc', examId: gateCse.id },
    { name: 'Digital Logic', slug: 'digital-logic', examId: gateCse.id },
    { name: 'Computer Organization', slug: 'co', examId: gateCse.id },
    { name: 'Discrete Mathematics', slug: 'discrete-math', examId: gateCse.id },
    { name: 'Engineering Mathematics', slug: 'engineering-math', examId: gateCse.id },
    
    // GATE ECE
    { name: 'Network Theory', slug: 'network-theory', examId: gateEce.id },
    { name: 'Digital Electronics', slug: 'digital-electronics', examId: gateEce.id },
    { name: 'Signals & Systems', slug: 'signals-systems', examId: gateEce.id },
    { name: 'Control Systems', slug: 'control-systems', examId: gateEce.id },
    { name: 'Electronic Devices', slug: 'electronic-devices', examId: gateEce.id },
    { name: 'Communication Systems', slug: 'communication-systems', examId: gateEce.id },
    { name: 'Electromagnetic Theory', slug: 'emt', examId: gateEce.id },
    { name: 'Engineering Mathematics', slug: 'engineering-math-ece', examId: gateEce.id },

    // JEE Main
    { name: 'Physics', slug: 'physics', examId: jeeMain.id },
    { name: 'Chemistry', slug: 'chemistry', examId: jeeMain.id },
    { name: 'Mathematics', slug: 'mathematics', examId: jeeMain.id },

    // NEET
    { name: 'Physics', slug: 'neet-physics', examId: neet.id },
    { name: 'Chemistry', slug: 'neet-chemistry', examId: neet.id },
    { name: 'Biology', slug: 'neet-biology', examId: neet.id },

    // SSC CGL
    { name: 'Quantitative Aptitude', slug: 'quant', examId: sscCgl.id },
    { name: 'English Language', slug: 'english', examId: sscCgl.id },
    { name: 'General Intelligence & Reasoning', slug: 'reasoning', examId: sscCgl.id },
    { name: 'General Awareness', slug: 'gk', examId: sscCgl.id },
  ];

  for (const subject of subjects) {
    const existing = await prisma.subject.findFirst({
      where: { examId: subject.examId, slug: subject.slug }
    });
    if (existing) {
      await prisma.subject.update({
        where: { id: existing.id },
        data: subject,
      });
    } else {
      await prisma.subject.create({ data: subject });
    }
  }
  
  console.log('✅ Subjects seeded successfully.');
}
