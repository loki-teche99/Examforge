import 'server-only';
import { prisma } from '@/lib/db';

export async function getTodayChallenge(userId?: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let challenge = await prisma.dailyChallenge.findFirst({
    where: {
      date: {
        gte: today,
        lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
      },
    },
    include: {
      questions: {
        include: {
          question: {
            include: {
              options: {
                select: {
                  id: true,
                  text: true,
                  order: true,
                },
                orderBy: { order: 'asc' },
              },
              topic: true,
              subject: true,
            },
          },
        },
        orderBy: { order: 'asc' },
      },
    },
  });

  // If no challenge exists for today, auto-generate one from published questions
  if (!challenge) {
    challenge = await generateDailyChallenge(today);
  }

  let userAttempt = null;
  if (userId && challenge) {
    userAttempt = await prisma.dailyChallengeAttempt.findUnique({
      where: {
        userId_challengeId: {
          userId,
          challengeId: challenge.id,
        },
      },
    });
  }

  const questions = challenge?.questions.map((cq) => {
    const q = cq.question;
    return {
      id: q.id,
      text: q.text,
      type: q.type,
      difficulty: q.difficulty,
      marks: q.marks,
      negativeMarks: q.negativeMarks,
      options: q.options,
      topic: q.topic?.name,
      subject: q.subject?.name,
    };
  }) || [];

  return {
    id: challenge?.id || '',
    date: today.toISOString().split('T')[0],
    title: challenge?.title || "Today's Daily Challenge",
    questions,
    isCompleted: !!userAttempt,
    userAttempt: userAttempt
      ? {
          score: userAttempt.score || 0,
          maxScore: userAttempt.maxScore || 10,
          accuracy: userAttempt.accuracy || 0,
          correct: userAttempt.correct || 0,
          incorrect: userAttempt.incorrect || 0,
          unanswered: userAttempt.unanswered || 0,
          timeTaken: userAttempt.timeTaken || 0,
          streak: 1,
        }
      : undefined,
  };
}

export async function generateDailyChallenge(date: Date) {
  const publishedQuestions = await prisma.question.findMany({
    where: { status: 'PUBLISHED' },
    include: { options: true, topic: true, subject: true },
    take: 50,
  });

  const selectedQuestions = publishedQuestions
    .sort(() => 0.5 - Math.random())
    .slice(0, 10);

  const challenge = await prisma.dailyChallenge.create({
    data: {
      date,
      title: `Daily Challenge — ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
      isActive: true,
      questions: {
        create: selectedQuestions.map((q, idx) => ({
          questionId: q.id,
          order: idx + 1,
        })),
      },
    },
    include: {
      questions: {
        include: {
          question: {
            include: {
              options: true,
              topic: true,
              subject: true,
            },
          },
        },
        orderBy: { order: 'asc' },
      },
    },
  });

  return challenge;
}

export async function submitDailyChallengeAttempt(
  userId: string,
  challengeId: string,
  responses: Record<string, { selectedOptionIds: string[]; timeSpent: number }>
) {
  const challenge = await prisma.dailyChallenge.findUnique({
    where: { id: challengeId },
    include: {
      questions: {
        include: {
          question: {
            include: {
              options: true,
            },
          },
        },
      },
    },
  });

  if (!challenge) {
    throw new Error('Challenge not found');
  }

  let correctCount = 0;
  let incorrectCount = 0;
  let attemptedCount = 0;
  let totalTime = 0;

  for (const cq of challenge.questions) {
    const q = cq.question;
    const userResp = responses[q.id];
    const selectedIds = userResp?.selectedOptionIds || [];

    if (selectedIds.length > 0) {
      attemptedCount++;
      totalTime += userResp?.timeSpent || 0;

      const correctOpt = q.options.find((o) => o.isCorrect);
      if (correctOpt && selectedIds[0] === correctOpt.id) {
        correctCount++;
      } else {
        incorrectCount++;
      }
    }
  }

  const score = correctCount;
  const maxScore = challenge.questions.length;
  const accuracy = attemptedCount > 0 ? parseFloat(((correctCount / attemptedCount) * 100).toFixed(1)) : 0;
  const unanswered = maxScore - attemptedCount;

  // Update user streak
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const currentStreak = (user?.currentStreak || 0) + 1;
  const longestStreak = Math.max(currentStreak, user?.longestStreak || 0);

  await prisma.user.update({
    where: { id: userId },
    data: {
      currentStreak,
      longestStreak,
      xp: { increment: 25 + correctCount * 5 },
      lastActiveDate: new Date(),
    },
  });

  const attempt = await prisma.dailyChallengeAttempt.upsert({
    where: {
      userId_challengeId: {
        userId,
        challengeId,
      },
    },
    update: {
      score,
      maxScore,
      accuracy,
      correct: correctCount,
      incorrect: incorrectCount,
      unanswered,
      timeTaken: totalTime,
      responses: responses as any,
    },
    create: {
      userId,
      challengeId,
      score,
      maxScore,
      accuracy,
      correct: correctCount,
      incorrect: incorrectCount,
      unanswered,
      timeTaken: totalTime,
      responses: responses as any,
    },
  });

  return {
    score,
    maxScore,
    accuracy,
    correct: correctCount,
    incorrect: incorrectCount,
    unanswered,
    timeTaken: totalTime,
    streak: currentStreak,
  };
}

export async function getDailyChallengeLeaderboard(date: Date) {
  return prisma.dailyChallengeAttempt.findMany({
    where: { challenge: { date } },
    include: {
      user: {
        select: {
          id: true,
          displayName: true,
          avatarUrl: true,
          level: true,
        },
      },
    },
    orderBy: [{ score: 'desc' }, { timeTaken: 'asc' }],
    take: 20,
  });
}
