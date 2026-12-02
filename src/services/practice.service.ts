import 'server-only';
import { prisma } from '@/lib/db';

export async function getPracticeTopics(examSlug?: string) {
  const where: any = { isActive: true };
  if (examSlug) {
    where.subject = {
      exam: { slug: examSlug },
    };
  }

  return prisma.topic.findMany({
    where,
    include: {
      subject: {
        include: {
          exam: {
            select: { name: true, slug: true },
          },
        },
      },
      _count: {
        select: { questions: true },
      },
    },
    orderBy: { order: 'asc' },
  });
}

export async function getPracticeQuestions(topicId: string, difficulty?: any, count: number = 10) {
  const where: any = { topicId, status: 'PUBLISHED' };
  if (difficulty && difficulty !== 'ALL') {
    where.difficulty = difficulty;
  }

  const questions = await prisma.question.findMany({
    where,
    include: {
      options: {
        orderBy: { order: 'asc' },
      },
      topic: true,
      subject: true,
    },
    take: count * 3,
  });

  return questions.sort(() => 0.5 - Math.random()).slice(0, count);
}

export async function getWeakTopics(userId: string) {
  const responses = await prisma.testResponse.findMany({
    where: {
      userId,
      isCorrect: { not: null },
    },
    include: {
      question: {
        include: {
          topic: {
            include: {
              subject: true,
            },
          },
        },
      },
    },
  });

  const map = new Map<string, { topic: any; total: number; correct: number }>();

  for (const r of responses) {
    if (!r.question.topic) continue;
    const tId = r.question.topic.id;
    const entry = map.get(tId) || { topic: r.question.topic, total: 0, correct: 0 };
    entry.total++;
    if (r.isCorrect) entry.correct++;
    map.set(tId, entry);
  }

  const weak = [];
  for (const item of map.values()) {
    const accuracy = item.total > 0 ? (item.correct / item.total) * 100 : 0;
    if (accuracy < 60) {
      weak.push({
        topic: item.topic,
        accuracy: Math.round(accuracy),
        questionsAttempted: item.total,
      });
    }
  }

  return weak.sort((a, b) => a.accuracy - b.accuracy);
}

export async function savePracticeResult(userId: string, topicId: string, score: number, total: number) {
  // Update user XP
  await prisma.user.update({
    where: { id: userId },
    data: {
      xp: { increment: score * 5 },
      lastActiveDate: new Date(),
    },
  }).catch(console.error);

  return { success: true };
}
