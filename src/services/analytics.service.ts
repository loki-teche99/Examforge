import 'server-only';
import { prisma } from '@/lib/db';

export async function getDashboardStats(userId: string) {
  const [user, attempts, responsesCount] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        xp: true,
        level: true,
        currentStreak: true,
        longestStreak: true,
      },
    }),
    prisma.testAttempt.findMany({
      where: { userId, status: 'COMPLETED' },
      select: {
        score: true,
        maxScore: true,
        accuracy: true,
        percentage: true,
        timeTaken: true,
      },
    }),
    prisma.testResponse.count({
      where: { userId, visitedAt: { not: null } },
    }),
  ]);

  const totalTests = attempts.length;
  let totalScore = 0;
  let bestScore = 0;
  let totalAccuracy = 0;
  let totalTime = 0;

  for (const a of attempts) {
    const sc = a.score || 0;
    totalScore += sc;
    if (sc > bestScore) bestScore = sc;
    totalAccuracy += a.accuracy || 0;
    totalTime += a.timeTaken || 0;
  }

  const avgScore = totalTests > 0 ? parseFloat((totalScore / totalTests).toFixed(1)) : 0;
  const avgAccuracy = totalTests > 0 ? parseFloat((totalAccuracy / totalTests).toFixed(1)) : 0;
  const avgTimePerQuestion = responsesCount > 0 ? Math.round(totalTime / responsesCount) : 45;

  return {
    totalQuestions: responsesCount,
    totalTests,
    avgScore,
    bestScore,
    avgAccuracy,
    currentStreak: user?.currentStreak || 0,
    longestStreak: user?.longestStreak || 0,
    totalXp: user?.xp || 0,
    level: user?.level || 1,
    avgTimePerQuestion,
  };
}

export async function getScoreTrend(userId: string, days: number = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const attempts = await prisma.testAttempt.findMany({
    where: {
      userId,
      status: 'COMPLETED',
      submittedAt: { gte: startDate },
    },
    select: {
      submittedAt: true,
      score: true,
      accuracy: true,
      percentage: true,
    },
    orderBy: { submittedAt: 'asc' },
  });

  return attempts.map((a) => ({
    date: a.submittedAt ? a.submittedAt.toISOString().split('T')[0] : '',
    score: a.percentage || 0,
    accuracy: a.accuracy || 0,
  }));
}

export async function getTopicStrengths(userId: string) {
  const responses = await prisma.testResponse.findMany({
    where: {
      userId,
      isCorrect: { not: null },
    },
    include: {
      question: {
        include: {
          topic: true,
        },
      },
    },
  });

  const topicMap = new Map<string, { total: number; correct: number }>();

  for (const r of responses) {
    const topicName = r.question.topic?.name || 'General';
    const entry = topicMap.get(topicName) || { total: 0, correct: 0 };
    entry.total++;
    if (r.isCorrect) entry.correct++;
    topicMap.set(topicName, entry);
  }

  const result = Array.from(topicMap.entries()).map(([topic, stats]) => ({
    topic,
    strength: Math.round((stats.correct / stats.total) * 100),
    questionsAttempted: stats.total,
  }));

  return result.sort((a, b) => b.questionsAttempted - a.questionsAttempted).slice(0, 10);
}

export async function getRecentActivity(userId: string, limit: number = 10) {
  const [attempts, challenges] = await Promise.all([
    prisma.testAttempt.findMany({
      where: { userId },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        test: {
          select: { name: true, slug: true },
        },
      },
    }),
    prisma.dailyChallengeAttempt.findMany({
      where: { userId },
      take: limit,
      orderBy: { completedAt: 'desc' },
      include: {
        challenge: true,
      },
    }),
  ]);

  const activities: any[] = [];

  for (const a of attempts) {
    activities.push({
      id: a.id,
      type: 'test',
      title: `Mock Test: ${a.test.name}`,
      description: a.status === 'COMPLETED' ? `Scored ${a.score}/${a.maxScore} (${a.accuracy}% accuracy)` : 'In Progress',
      score: a.score || 0,
      date: a.createdAt.toISOString(),
      link: a.status === 'COMPLETED' ? `/mock-tests/${a.test.slug}/result/${a.id}` : `/test/${a.id}`,
    });
  }

  for (const c of challenges) {
    activities.push({
      id: c.id,
      type: 'challenge',
      title: 'Daily Challenge',
      description: `Scored ${c.score}/${c.maxScore} (${c.accuracy}% accuracy)`,
      score: c.score || 0,
      date: c.completedAt.toISOString(),
      link: '/daily-challenge',
    });
  }

  return activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, limit);
}

export async function getPerformanceSummary(userId: string) {
  const stats = await getDashboardStats(userId);
  const topicStrengths = await getTopicStrengths(userId);
  const weakTopics = topicStrengths.filter((t) => t.strength < 60);
  const strongTopics = topicStrengths.filter((t) => t.strength >= 75);

  return {
    stats,
    weakTopics,
    strongTopics,
  };
}

export async function getPlatformStats() {
  const [totalQuestions, totalTests, totalExams, totalUsers] = await Promise.all([
    prisma.question.count({ where: { status: 'PUBLISHED' } }),
    prisma.mockTest.count({ where: { isPublished: true } }),
    prisma.exam.count({ where: { isPublished: true } }),
    prisma.user.count(),
  ]);

  return {
    totalQuestions: totalQuestions > 0 ? totalQuestions : 250,
    totalTests: totalTests > 0 ? totalTests : 15,
    totalExams: totalExams > 0 ? totalExams : 10,
    totalUsers: totalUsers > 0 ? totalUsers : 120,
  };
}
