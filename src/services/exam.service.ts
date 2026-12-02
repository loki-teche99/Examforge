import 'server-only';
import { prisma } from '@/lib/db';

export async function getExamCategories() {
  return prisma.examCategory.findMany({
    where: { isActive: true },
    include: {
      _count: {
        select: { exams: true },
      },
    },
    orderBy: { order: 'asc' },
  });
}

export async function getExams(filters: { categoryId?: string; search?: string; page?: number; pageSize?: number }) {
  const { categoryId, search, page = 1, pageSize = 20 } = filters;
  const skip = (page - 1) * pageSize;

  const where: any = { isPublished: true };
  if (categoryId) where.categoryId = categoryId;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { conductingAuthority: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [total, data] = await Promise.all([
    prisma.exam.count({ where }),
    prisma.exam.findMany({
      where,
      skip,
      take: pageSize,
      include: {
        category: true,
        _count: {
          select: {
            subjects: true,
            mockTests: true,
            previousPapers: true,
            questions: true,
          },
        },
      },
      orderBy: [{ isFeatured: 'desc' }, { order: 'asc' }],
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

export async function getFeaturedExams() {
  return prisma.exam.findMany({
    where: { isPublished: true, isFeatured: true },
    include: {
      category: true,
      _count: {
        select: {
          subjects: true,
          mockTests: true,
          questions: true,
        },
      },
    },
    take: 6,
    orderBy: { order: 'asc' },
  });
}

export async function getExamBySlug(slug: string) {
  return prisma.exam.findUnique({
    where: { slug },
    include: {
      category: true,
      subjects: {
        where: { isActive: true },
        include: {
          _count: {
            select: {
              topics: true,
              questions: true,
            },
          },
        },
        orderBy: { order: 'asc' },
      },
      mockTests: {
        where: { isPublished: true },
        include: {
          _count: {
            select: { attempts: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
      previousPapers: {
        where: { isPublished: true },
        orderBy: { year: 'desc' },
      },
    },
  });
}

export async function getSubjectsByExam(examId: string) {
  return prisma.subject.findMany({
    where: { examId, isActive: true },
    include: {
      _count: {
        select: { topics: true, questions: true },
      },
    },
    orderBy: { order: 'asc' },
  });
}

export async function getTopicsBySubject(subjectId: string) {
  return prisma.topic.findMany({
    where: { subjectId, isActive: true },
    include: {
      _count: {
        select: { questions: true, subTopics: true },
      },
    },
    orderBy: { order: 'asc' },
  });
}

export async function getTopicBySlug(examSlug: string, subjectSlug: string, topicSlug: string) {
  const exam = await prisma.exam.findUnique({
    where: { slug: examSlug },
  });
  if (!exam) return null;

  const subject = await prisma.subject.findFirst({
    where: { examId: exam.id, slug: subjectSlug },
  });
  if (!subject) return null;

  return prisma.topic.findFirst({
    where: { subjectId: subject.id, slug: topicSlug },
    include: {
      subject: true,
      subTopics: {
        orderBy: { order: 'asc' },
      },
      studyResources: {
        where: { isPublished: true },
        orderBy: { order: 'asc' },
      },
      _count: {
        select: { questions: true },
      },
    },
  });
}
