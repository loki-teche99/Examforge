import 'server-only';
import { prisma } from '@/lib/db';
import { scoreTest } from '@/lib/scoring';
import type { TestSession, TestSessionSection, TestSessionQuestion, TestResponseData } from '@/types';

export async function getPublishedTests(filters: { examId?: string; search?: string; page?: number; pageSize?: number }) {
  const { examId, search, page = 1, pageSize = 20 } = filters;
  const skip = (page - 1) * pageSize;

  const where: any = {
    isPublished: true,
  };

  if (examId) {
    where.examId = examId;
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [total, tests] = await Promise.all([
    prisma.mockTest.count({ where }),
    prisma.mockTest.findMany({
      where,
      skip,
      take: pageSize,
      include: {
        exam: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        _count: {
          select: {
            attempts: true,
            sections: true,
          },
        },
      },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
    }),
  ]);

  return {
    data: tests,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getTestBySlug(slug: string) {
  return prisma.mockTest.findUnique({
    where: { slug },
    include: {
      exam: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      sections: {
        include: {
          subject: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          questions: {
            include: {
              question: {
                include: {
                  options: {
                    select: {
                      id: true,
                      text: true,
                      order: true,
                      imageUrl: true,
                    },
                    orderBy: { order: 'asc' },
                  },
                },
              },
            },
            orderBy: { order: 'asc' },
          },
        },
        orderBy: { order: 'asc' },
      },
    },
  });
}

export async function getTestForUser(testSlug: string, userId: string) {
  const test = await getTestBySlug(testSlug);
  if (!test) return null;

  const userAttempts = await prisma.testAttempt.findMany({
    where: {
      testId: test.id,
      userId,
    },
    orderBy: { createdAt: 'desc' },
  });

  const lastAttempt = userAttempts[0] || null;
  const canAttempt = !test.attemptLimit || userAttempts.length < test.attemptLimit;

  return {
    test,
    userAttemptCount: userAttempts.length,
    lastAttempt,
    canAttempt,
  };
}

export async function startTestAttempt(userId: string, testId: string): Promise<TestSession> {
  const test = await prisma.mockTest.findUnique({
    where: { id: testId, isPublished: true },
    include: {
      sections: {
        include: {
          questions: {
            include: {
              question: {
                include: {
                  options: {
                    orderBy: { order: 'asc' },
                  },
                },
              },
            },
            orderBy: { order: 'asc' },
          },
        },
        orderBy: { order: 'asc' },
      },
    },
  });

  if (!test) {
    throw new Error('Test not found or not published');
  }

  // Check attempt limit
  if (test.attemptLimit) {
    const existingCount = await prisma.testAttempt.count({
      where: { testId: test.id, userId },
    });
    if (existingCount >= test.attemptLimit) {
      throw new Error(`Attempt limit reached (${test.attemptLimit} attempts maximum)`);
    }
  }

  const allQuestions: TestSessionQuestion[] = [];
  const sectionsData: TestSessionSection[] = [];

  for (const section of test.sections) {
    let sectionQuestions = section.questions.map((mq) => mq.question);

    // Shuffle questions if configured
    if (test.randomizeQuestions) {
      sectionQuestions = [...sectionQuestions].sort(() => Math.random() - 0.5);
    }

    const questionIds: string[] = [];

    for (const q of sectionQuestions) {
      let options = q.options.map((opt) => ({
        id: opt.id,
        text: opt.text,
        order: opt.order,
        imageUrl: opt.imageUrl,
      }));

      // Shuffle options if configured and MCQ
      if (test.randomizeOptions && options.length > 0) {
        options = [...options].sort(() => Math.random() - 0.5);
      }

      questionIds.push(q.id);

      allQuestions.push({
        id: q.id,
        sectionId: section.id,
        text: q.text,
        type: q.type as any,
        marks: q.marks,
        negativeMarks: q.negativeMarks,
        options,
        imageUrl: q.imageUrl,
        assertionText: q.assertionText || undefined,
        reasonText: q.reasonText || undefined,
        matchData: (q.matchData as any) || undefined,
      });
    }

    sectionsData.push({
      id: section.id,
      name: section.name,
      questionIds,
    });
  }

  const startedAt = new Date();
  const endsAt = new Date(startedAt.getTime() + test.duration * 60 * 1000);

  const snapshotData = {
    testName: test.name,
    duration: test.duration,
    totalQuestions: allQuestions.length,
    totalMarks: test.totalMarks,
    questionOrder: allQuestions.map((q) => q.id),
  };

  const attempt = await prisma.testAttempt.create({
    data: {
      userId,
      testId: test.id,
      status: 'IN_PROGRESS',
      startedAt,
      maxScore: test.totalMarks,
      snapshotData,
    },
  });

  // Initialize response rows
  if (allQuestions.length > 0) {
    await prisma.testResponse.createMany({
      data: allQuestions.map((q) => ({
        attemptId: attempt.id,
        questionId: q.id,
        userId,
        selectedOptionIds: [],
        timeSpent: 0,
        markedForReview: false,
      })),
      skipDuplicates: true,
    });
  }

  return {
    attemptId: attempt.id,
    testId: test.id,
    testName: test.name,
    duration: test.duration,
    startedAt: startedAt.toISOString(),
    endsAt: endsAt.toISOString(),
    totalQuestions: allQuestions.length,
    sections: sectionsData,
    questions: allQuestions,
    responses: {},
  };
}

export async function getAttemptSession(attemptId: string, userId: string): Promise<TestSession | null> {
  const attempt = await prisma.testAttempt.findFirst({
    where: { id: attemptId, userId },
    include: {
      test: {
        include: {
          sections: {
            include: {
              questions: {
                include: {
                  question: {
                    include: {
                      options: {
                        orderBy: { order: 'asc' },
                      },
                    },
                  },
                },
                orderBy: { order: 'asc' },
              },
            },
            orderBy: { order: 'asc' },
          },
        },
      },
      responses: true,
    },
  });

  if (!attempt) return null;

  const test = attempt.test;
  const endsAt = new Date(attempt.startedAt.getTime() + test.duration * 60 * 1000);

  const allQuestions: TestSessionQuestion[] = [];
  const sectionsData: TestSessionSection[] = [];

  for (const section of test.sections) {
    const questionIds: string[] = [];
    for (const mq of section.questions) {
      const q = mq.question;
      questionIds.push(q.id);
      allQuestions.push({
        id: q.id,
        sectionId: section.id,
        text: q.text,
        type: q.type as any,
        marks: q.marks,
        negativeMarks: q.negativeMarks,
        options: q.options.map((opt) => ({
          id: opt.id,
          text: opt.text,
          order: opt.order,
          imageUrl: opt.imageUrl,
        })),
        imageUrl: q.imageUrl,
        assertionText: q.assertionText || undefined,
        reasonText: q.reasonText || undefined,
        matchData: (q.matchData as any) || undefined,
      });
    }

    sectionsData.push({
      id: section.id,
      name: section.name,
      questionIds,
    });
  }

  const responsesMap: Record<string, TestResponseData> = {};
  for (const r of attempt.responses) {
    responsesMap[r.questionId] = {
      selectedOptionIds: r.selectedOptionIds || [],
      numericalAnswer: r.numericalAnswer,
      textAnswer: r.textAnswer,
      markedForReview: r.markedForReview,
      visited: !!r.visitedAt,
      timeSpent: r.timeSpent,
    };
  }

  return {
    attemptId: attempt.id,
    testId: test.id,
    testName: test.name,
    duration: test.duration,
    startedAt: attempt.startedAt.toISOString(),
    endsAt: endsAt.toISOString(),
    totalQuestions: allQuestions.length,
    sections: sectionsData,
    questions: allQuestions,
    responses: responsesMap,
  };
}

export async function saveResponses(
  attemptId: string,
  userId: string,
  responses: Record<string, Partial<TestResponseData>>
) {
  const attempt = await prisma.testAttempt.findFirst({
    where: { id: attemptId, userId, status: 'IN_PROGRESS' },
  });

  if (!attempt) {
    throw new Error('Attempt not found or already submitted');
  }

  const updates = Object.entries(responses).map(([questionId, data]) => {
    return prisma.testResponse.upsert({
      where: {
        attemptId_questionId: {
          attemptId,
          questionId,
        },
      },
      update: {
        selectedOptionIds: data.selectedOptionIds ?? undefined,
        numericalAnswer: data.numericalAnswer ?? undefined,
        textAnswer: data.textAnswer ?? undefined,
        markedForReview: data.markedForReview ?? undefined,
        timeSpent: data.timeSpent ?? undefined,
        visitedAt: data.visited ? new Date() : undefined,
      },
      create: {
        attemptId,
        questionId,
        userId,
        selectedOptionIds: data.selectedOptionIds || [],
        numericalAnswer: data.numericalAnswer ?? null,
        textAnswer: data.textAnswer ?? null,
        markedForReview: data.markedForReview ?? false,
        timeSpent: data.timeSpent ?? 0,
        visitedAt: data.visited ? new Date() : null,
      },
    });
  });

  await prisma.$transaction(updates);
  return { success: true };
}

export async function submitAttempt(
  attemptId: string,
  userId: string,
  responses?: Record<string, Partial<TestResponseData>>
) {
  const attempt = await prisma.testAttempt.findFirst({
    where: { id: attemptId, userId },
    include: {
      test: {
        include: {
          sections: {
            include: {
              subject: true,
              questions: {
                include: {
                  question: {
                    include: {
                      options: true,
                      subject: true,
                      topic: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
      responses: true,
    },
  });

  if (!attempt) {
    throw new Error('Attempt not found');
  }

  if (attempt.status === 'COMPLETED') {
    return {
      attemptId: attempt.id,
      score: attempt.score,
      maxScore: attempt.maxScore,
      percentage: attempt.percentage,
      accuracy: attempt.accuracy,
      resultUrl: `/mock-tests/${attempt.test.slug}/result/${attempt.id}`,
    };
  }

  // Save latest responses if provided
  if (responses && Object.keys(responses).length > 0) {
    await saveResponses(attemptId, userId, responses).catch(console.error);
  }

  // Fetch updated responses
  const dbResponses = await prisma.testResponse.findMany({
    where: { attemptId },
  });

  const responseMap = new Map(dbResponses.map((r) => [r.questionId, r]));

  // Collect all questions with correct answers for scoring
  const allQuestionsWithAnswers: any[] = [];
  const subjectMap = new Map<string, { total: number; correct: number; incorrect: number; unattempted: number; score: number; maxScore: number }>();

  for (const section of attempt.test.sections) {
    for (const mq of section.questions) {
      const q = mq.question;
      allQuestionsWithAnswers.push(q);

      const subjName = section.subject?.name || 'General';
      if (!subjectMap.has(subjName)) {
        subjectMap.set(subjName, { total: 0, correct: 0, incorrect: 0, unattempted: 0, score: 0, maxScore: 0 });
      }
    }
  }

  let totalScore = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let attemptedCount = 0;
  let unattemptedCount = 0;
  const maxScore = attempt.test.totalMarks;

  const responseUpdates: any[] = [];

  for (const q of allQuestionsWithAnswers) {
    const userResp = responseMap.get(q.id);
    const selectedIds = userResp?.selectedOptionIds || [];
    const numAns = userResp?.numericalAnswer;

    const isAttempted =
      selectedIds.length > 0 ||
      numAns !== null && numAns !== undefined ||
      !!userResp?.textAnswer;

    let isCorrect = false;
    let marksObtained = 0;

    const subjName = q.subject?.name || 'General';
    const subjStats = subjectMap.get(subjName)!;
    subjStats.total++;
    subjStats.maxScore += q.marks;

    if (isAttempted) {
      attemptedCount++;

      if (q.type === 'SINGLE_CHOICE' || q.type === 'TRUE_FALSE') {
        const correctOpt = q.options.find((o: any) => o.isCorrect);
        isCorrect = selectedIds.length === 1 && selectedIds[0] === correctOpt?.id;
      } else if (q.type === 'MULTIPLE_CHOICE') {
        const correctIds = q.options.filter((o: any) => o.isCorrect).map((o: any) => o.id);
        const hasWrong = selectedIds.some((id: string) => !correctIds.includes(id));
        const allCorrectChosen = correctIds.every((id: string) => selectedIds.includes(id));
        isCorrect = !hasWrong && allCorrectChosen;
      } else if (q.type === 'NUMERICAL') {
        if (q.numericalAnswer !== null && numAns !== null && numAns !== undefined) {
          const tol = q.numericalTolerance || 0;
          isCorrect = Math.abs(numAns - q.numericalAnswer) <= tol;
        }
      }

      if (isCorrect) {
        correctCount++;
        marksObtained = q.marks;
        subjStats.correct++;
        subjStats.score += q.marks;
      } else {
        incorrectCount++;
        marksObtained = -q.negativeMarks;
        subjStats.incorrect++;
        subjStats.score -= q.negativeMarks;
      }
    } else {
      unattemptedCount++;
      subjStats.unattempted++;
    }

    totalScore += marksObtained;

    if (userResp) {
      responseUpdates.push(
        prisma.testResponse.update({
          where: { id: userResp.id },
          data: {
            isCorrect,
            marksObtained,
          },
        })
      );
    }
  }

  // Cap minimum score to 0 or allow negative depending on exam rules
  const finalScore = Math.max(0, parseFloat(totalScore.toFixed(2)));
  const accuracy = attemptedCount > 0 ? parseFloat(((correctCount / attemptedCount) * 100).toFixed(1)) : 0;
  const percentage = maxScore > 0 ? parseFloat(((finalScore / maxScore) * 100).toFixed(1)) : 0;
  const submittedAt = new Date();
  const timeTaken = Math.floor((submittedAt.getTime() - attempt.startedAt.getTime()) / 1000);

  const subjectBreakdown = Array.from(subjectMap.entries()).map(([subject, stats]) => ({
    subject,
    score: Math.max(0, stats.score),
    maxScore: stats.maxScore,
    correct: stats.correct,
    incorrect: stats.incorrect,
    unanswered: stats.unattempted,
    accuracy: stats.correct + stats.incorrect > 0 ? ((stats.correct / (stats.correct + stats.incorrect)) * 100) : 0,
    percentage: stats.maxScore > 0 ? ((stats.score / stats.maxScore) * 100) : 0,
  }));

  // Execute response updates
  if (responseUpdates.length > 0) {
    await prisma.$transaction(responseUpdates);
  }

  // Update attempt
  await prisma.testAttempt.update({
    where: { id: attempt.id },
    data: {
      status: 'COMPLETED',
      submittedAt,
      score: finalScore,
      accuracy,
      percentage,
      attempted: attemptedCount,
      correct: correctCount,
      incorrect: incorrectCount,
      unanswered: unattemptedCount,
      timeTaken,
      subjectBreakdown: subjectBreakdown as any,
    },
  });

  // Award XP to user (50 XP for test completion + 5 XP per correct question)
  const xpEarned = 50 + correctCount * 5;
  await prisma.user.update({
    where: { id: userId },
    data: {
      xp: { increment: xpEarned },
      level: { increment: 0 }, // can calculate level
      lastActiveDate: new Date(),
    },
  }).catch(console.error);

  return {
    attemptId: attempt.id,
    score: finalScore,
    maxScore,
    percentage,
    accuracy,
    correct: correctCount,
    incorrect: incorrectCount,
    unanswered: unattemptedCount,
    resultUrl: `/mock-tests/${attempt.test.slug}/result/${attempt.id}`,
  };
}

export async function getAttemptResult(attemptId: string, userId: string) {
  const attempt = await prisma.testAttempt.findFirst({
    where: { id: attemptId, userId },
    include: {
      test: {
        include: {
          exam: true,
        },
      },
      responses: {
        include: {
          question: {
            include: {
              options: true,
              topic: true,
              subject: true,
            },
          },
        },
      },
    },
  });

  if (!attempt) return null;

  const questions = attempt.responses.map((r) => {
    const q = r.question;
    const correctOptions = q.options.filter((o) => o.isCorrect).map((o) => o.id);

    return {
      question: {
        id: q.id,
        text: q.text,
        type: q.type,
        difficulty: q.difficulty,
        marks: q.marks,
        negativeMarks: q.negativeMarks,
        options: q.options,
        imageUrl: q.imageUrl,
        explanation: q.explanation || undefined,
        correctAnswer: q.type === 'SINGLE_CHOICE' ? correctOptions[0] : correctOptions,
        numericalAnswer: q.numericalAnswer ?? undefined,
        numericalTolerance: q.numericalTolerance ?? undefined,
        subject: q.subject?.name,
        topic: q.topic?.name,
      },
      userAnswer:
        q.type === 'NUMERICAL'
          ? r.numericalAnswer
          : r.selectedOptionIds.length === 1
          ? r.selectedOptionIds[0]
          : r.selectedOptionIds,
      isCorrect: r.isCorrect,
      marksObtained: r.marksObtained || 0,
      timeSpent: r.timeSpent,
      markedForReview: r.markedForReview,
    };
  });

  return {
    attempt: {
      id: attempt.id,
      testId: attempt.testId,
      testName: attempt.test.name,
      testSlug: attempt.test.slug,
      status: attempt.status,
      startedAt: attempt.startedAt.toISOString(),
      submittedAt: attempt.submittedAt?.toISOString() || null,
      score: attempt.score,
      maxScore: attempt.maxScore,
      percentage: attempt.percentage,
      accuracy: attempt.accuracy,
      attempted: attempt.attempted,
      correct: attempt.correct,
      incorrect: attempt.incorrect,
      unanswered: attempt.unanswered,
      timeTaken: attempt.timeTaken,
      rank: attempt.rank,
      percentile: attempt.percentile,
      autoSubmitted: attempt.autoSubmitted,
      subjectBreakdown: attempt.subjectBreakdown as any,
    },
    questions,
    recommendations: [
      {
        type: 'practice',
        title: 'Review Weak Topics',
        description: 'Focus on topics with less than 60% accuracy.',
        link: `/practice`,
        icon: 'target',
      },
      {
        type: 'test',
        title: 'Take Another Mock Test',
        description: 'Consistent test-taking builds speed and stamina.',
        link: `/mock-tests`,
        icon: 'check-circle',
      },
    ],
    shareUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'https://examforge.com'}/mock-tests/${attempt.test.slug}/result/${attempt.id}`,
  };
}

export async function getUserAttempts(userId: string) {
  return prisma.testAttempt.findMany({
    where: { userId },
    include: {
      test: {
        select: {
          id: true,
          name: true,
          slug: true,
          exam: {
            select: {
              name: true,
              slug: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}
