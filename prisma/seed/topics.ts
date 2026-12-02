// ⚠️ DEVELOPMENT SEED DATA ONLY - Do not use in production
// This data is for testing and demonstration purposes
import { PrismaClient } from '@prisma/client';

export async function seedTopics(prisma: PrismaClient) {
  console.log('🌱 Seeding Topics...');
  
  const subjects = await prisma.subject.findMany({
    include: { exam: true }
  });

  const getSubjectId = (examSlug: string, subjectSlug: string) => {
    const s = subjects.find(sub => sub.exam.slug === examSlug && sub.slug === subjectSlug);
    if (!s) throw new Error(`Subject not found: ${examSlug} - ${subjectSlug}`);
    return s.id;
  };

  const topics = [
    // GATE CSE - Data Structures
    {
      name: 'Arrays', slug: 'arrays', subjectId: getSubjectId('gate-cse', 'dsa'),
      conceptContent: '# Arrays\n\nAn array is a collection of items stored at contiguous memory locations...\n\n### Operations\n- **Traversal**: O(n)\n- **Insertion**: O(n)\n- **Deletion**: O(n)\n- **Access**: O(1)'
    },
    { name: 'Linked Lists', slug: 'linked-lists', subjectId: getSubjectId('gate-cse', 'dsa') },
    { name: 'Stacks & Queues', slug: 'stacks-queues', subjectId: getSubjectId('gate-cse', 'dsa') },
    { name: 'Trees & BST', slug: 'trees-bst', subjectId: getSubjectId('gate-cse', 'dsa') },
    { name: 'Graphs', slug: 'graphs', subjectId: getSubjectId('gate-cse', 'dsa') },

    // GATE CSE - Programming
    {
      name: 'C Basics', slug: 'c-basics', subjectId: getSubjectId('gate-cse', 'programming'),
      conceptContent: '# C Basics\n\nC is a procedural programming language. It was initially developed by Dennis Ritchie in the year 1972.'
    },
    { name: 'Pointers', slug: 'pointers', subjectId: getSubjectId('gate-cse', 'programming') },
    { name: 'Functions', slug: 'functions', subjectId: getSubjectId('gate-cse', 'programming') },
    { name: 'Structures', slug: 'structures', subjectId: getSubjectId('gate-cse', 'programming') },
    { name: 'Memory Management', slug: 'memory-management', subjectId: getSubjectId('gate-cse', 'programming') },

    // GATE CSE - DBMS
    { name: 'Relational Model', slug: 'relational-model', subjectId: getSubjectId('gate-cse', 'dbms') },
    { name: 'SQL', slug: 'sql', subjectId: getSubjectId('gate-cse', 'dbms') },
    { name: 'Normalization', slug: 'normalization', subjectId: getSubjectId('gate-cse', 'dbms') },
    { name: 'Transactions', slug: 'transactions', subjectId: getSubjectId('gate-cse', 'dbms') },
    { name: 'Indexing', slug: 'indexing', subjectId: getSubjectId('gate-cse', 'dbms') },

    // JEE Main - Physics
    { name: 'Mechanics', slug: 'mechanics', subjectId: getSubjectId('jee-main', 'physics') },
    { name: 'Thermodynamics', slug: 'thermodynamics', subjectId: getSubjectId('jee-main', 'physics') },
    { name: 'Electrostatics', slug: 'electrostatics', subjectId: getSubjectId('jee-main', 'physics') },
    { name: 'Optics', slug: 'optics', subjectId: getSubjectId('jee-main', 'physics') },
    { name: 'Modern Physics', slug: 'modern-physics', subjectId: getSubjectId('jee-main', 'physics') },

    // JEE Main - Mathematics
    { name: 'Algebra', slug: 'algebra', subjectId: getSubjectId('jee-main', 'mathematics') },
    { name: 'Calculus', slug: 'calculus', subjectId: getSubjectId('jee-main', 'mathematics') },
    { name: 'Coordinate Geometry', slug: 'coordinate-geometry', subjectId: getSubjectId('jee-main', 'mathematics') },
    { name: 'Trigonometry', slug: 'trigonometry', subjectId: getSubjectId('jee-main', 'mathematics') },
    { name: 'Probability & Statistics', slug: 'probability-statistics', subjectId: getSubjectId('jee-main', 'mathematics') },
  ];

  for (const topic of topics) {
    const existing = await prisma.topic.findFirst({
      where: { subjectId: topic.subjectId, slug: topic.slug }
    });
    if (existing) {
      await prisma.topic.update({
        where: { id: existing.id },
        data: topic,
      });
    } else {
      await prisma.topic.create({ data: topic });
    }
  }
  
  console.log('✅ Topics seeded successfully.');
}
