import 'server-only';
import { prisma } from '@/lib/db';

export async function getQuestions(filters: {
  examId?: string;
  subjectId?: string;
  topicId?: string;
  difficulty?: any;
  type?: any;
  status?: any;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const {
    examId,
    subjectId,
    topicId,
    difficulty,
    type,
    status = 'PUBLISHED',
    search,
    page = 1,
    pageSize = 20,
  } = filters;
  const skip = (page - 1) * pageSize;

  const where: any = {};
  if (status) where.status = status;
  if (examId) where.examId = examId;
  if (subjectId) where.subjectId = subjectId;
  if (topicId) where.topicId = topicId;
  if (difficulty) where.difficulty = difficulty;
  if (type) where.type = type;
  if (search) {
    where.OR = [
      { text: { contains: search, mode: 'insensitive' } },
      { explanation: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [total, data] = await Promise.all([
    prisma.question.count({ where }),
    prisma.question.findMany({
      where,
      skip,
      take: pageSize,
      include: {
        options: { orderBy: { order: 'asc' } },
        exam: { select: { name: true, slug: true } },
        subject: { select: { name: true, slug: true } },
        topic: { select: { name: true, slug: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return {
    data,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getQuestionById(id: string) {
  return prisma.question.findUnique({
    where: { id },
    include: {
      options: { orderBy: { order: 'asc' } },
      exam: true,
      subject: true,
      topic: true,
      subTopic: true,
    },
  });
}

export async function getQuestionsByTopic(topicId: string, difficulty?: any, limit: number = 10) {
  const where: any = { topicId, status: 'PUBLISHED' };
  if (difficulty) where.difficulty = difficulty;

  return prisma.question.findMany({
    where,
    take: limit,
    include: {
      options: { orderBy: { order: 'asc' } },
      topic: true,
      subject: true,
    },
  });
}

export async function getRandomQuestions(filters: {
  examId?: string;
  topicId?: string;
  difficulty?: any;
  limit?: number;
}) {
  const { limit = 10, ...rest } = filters;
  const where: any = { ...rest, status: 'PUBLISHED' };

  const questions = await prisma.question.findMany({
    where,
    include: {
      options: { orderBy: { order: 'asc' } },
      topic: true,
    },
    take: 100, // sample pool
  });

  return questions.sort(() => 0.5 - Math.random()).slice(0, limit);
}

export async function createQuestion(data: any) {
  const { options, ...questionData } = data;
  return prisma.question.create({
    data: {
      ...questionData,
      status: questionData.status || 'PUBLISHED',
      options: options
        ? {
            create: options.map((opt: any, idx: number) => ({
              text: opt.text,
              isCorrect: !!opt.isCorrect,
              order: opt.order ?? idx,
              imageUrl: opt.imageUrl,
            })),
          }
        : undefined,
    },
    include: { options: true },
  });
}

export async function updateQuestion(id: string, data: any) {
  const { options, ...questionData } = data;

  if (options) {
    // Delete existing options and recreate
    await prisma.questionOption.deleteMany({ where: { questionId: id } });
    await prisma.questionOption.createMany({
      data: options.map((opt: any, idx: number) => ({
        questionId: id,
        text: opt.text,
        isCorrect: !!opt.isCorrect,
        order: opt.order ?? idx,
        imageUrl: opt.imageUrl,
      })),
    });
  }

  return prisma.question.update({
    where: { id },
    data: questionData,
    include: { options: true },
  });
}

export async function deleteQuestion(id: string) {
  return prisma.question.update({
    where: { id },
    data: { status: 'ARCHIVED' },
  });
}

export async function importQuestions(dataList: any[]) {
  let imported = 0;
  let errors = 0;

  for (const item of dataList) {
    try {
      const { options, ...qData } = item;
      await prisma.question.create({
        data: {
          ...qData,
          status: 'PUBLISHED',
          options: options
            ? {
                create: options.map((opt: any, idx: number) => ({
                  text: opt.text,
                  isCorrect: !!opt.isCorrect,
                  order: opt.order ?? idx,
                })),
              }
            : undefined,
        },
      });
      imported++;
    } catch {
      errors++;
    }
  }

  return { imported, errors };
}

export async function getQuestionStats() {
  const [total, published, draft, archived] = await Promise.all([
    prisma.question.count(),
    prisma.question.count({ where: { status: 'PUBLISHED' } }),
    prisma.question.count({ where: { status: 'DRAFT' } }),
    prisma.question.count({ where: { status: 'ARCHIVED' } }),
  ]);

  return { total, published, draft, archived };
}
