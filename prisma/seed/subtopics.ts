// ⚠️ DEVELOPMENT SEED DATA ONLY - Do not use in production
// This data is for testing and demonstration purposes
import { PrismaClient } from '@prisma/client';

export async function seedSubtopics(prisma: PrismaClient) {
  console.log('🌱 Seeding Subtopics...');
  
  const topics = await prisma.topic.findMany({
    include: { subject: { include: { exam: true } } }
  });

  const getTopicId = (examSlug: string, subjectSlug: string, topicSlug: string) => {
    const t = topics.find(t => 
      t.subject.exam.slug === examSlug && 
      t.subject.slug === subjectSlug && 
      t.slug === topicSlug
    );
    if (!t) throw new Error(`Topic not found: ${examSlug} - ${subjectSlug} - ${topicSlug}`);
    return t.id;
  };

  const subtopics = [
    { name: '1D Arrays', slug: '1d-arrays', topicId: getTopicId('gate-cse', 'dsa', 'arrays') },
    { name: '2D Arrays', slug: '2d-arrays', topicId: getTopicId('gate-cse', 'dsa', 'arrays') },
    { name: 'Singly Linked List', slug: 'sll', topicId: getTopicId('gate-cse', 'dsa', 'linked-lists') },
    { name: 'Doubly Linked List', slug: 'dll', topicId: getTopicId('gate-cse', 'dsa', 'linked-lists') },
    { name: 'Stack Operations', slug: 'stack-ops', topicId: getTopicId('gate-cse', 'dsa', 'stacks-queues') },
    { name: 'Queue Operations', slug: 'queue-ops', topicId: getTopicId('gate-cse', 'dsa', 'stacks-queues') },
    
    { name: 'Kinematics', slug: 'kinematics', topicId: getTopicId('jee-main', 'physics', 'mechanics') },
    { name: 'Newton Laws', slug: 'newton-laws', topicId: getTopicId('jee-main', 'physics', 'mechanics') },
    
    { name: 'Differentiation', slug: 'differentiation', topicId: getTopicId('jee-main', 'mathematics', 'calculus') },
    { name: 'Integration', slug: 'integration', topicId: getTopicId('jee-main', 'mathematics', 'calculus') },
  ];

  for (const st of subtopics) {
    const existing = await prisma.subTopic.findFirst({
      where: { topicId: st.topicId, slug: st.slug }
    });
    if (existing) {
      await prisma.subTopic.update({
        where: { id: existing.id },
        data: st,
      });
    } else {
      await prisma.subTopic.create({ data: st });
    }
  }
  
  console.log('✅ Subtopics seeded successfully.');
}
