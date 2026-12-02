import 'server-only';
import { prisma } from '@/lib/db';
import type { SearchResult, SearchResponse } from '@/types';

export async function search(
  query: string,
  type?: string,
  page: number = 1,
  pageSize: number = 20
): Promise<SearchResponse> {
  if (!query || query.trim().length === 0) {
    return { results: [], total: 0, page, pageSize, query: '' };
  }

  const cleanQuery = query.trim();
  const results: SearchResult[] = [];

  // Search Exams
  if (!type || type === 'all' || type === 'exam') {
    const exams = await prisma.exam.findMany({
      where: {
        isPublished: true,
        OR: [
          { name: { contains: cleanQuery, mode: 'insensitive' } },
          { description: { contains: cleanQuery, mode: 'insensitive' } },
          { conductingAuthority: { contains: cleanQuery, mode: 'insensitive' } },
        ],
      },
      take: 10,
    });

    for (const e of exams) {
      results.push({
        type: 'exam',
        id: e.id,
        title: e.name,
        description: e.shortDescription || e.description || `Prepare for ${e.name}`,
        url: `/exams/${e.slug}`,
      });
    }
  }

  // Search Mock Tests
  if (!type || type === 'all' || type === 'mock_test') {
    const tests = await prisma.mockTest.findMany({
      where: {
        isPublished: true,
        OR: [
          { name: { contains: cleanQuery, mode: 'insensitive' } },
          { description: { contains: cleanQuery, mode: 'insensitive' } },
        ],
      },
      include: {
        exam: { select: { slug: true } },
      },
      take: 10,
    });

    for (const t of tests) {
      results.push({
        type: 'mock_test',
        id: t.id,
        title: t.name,
        description: t.description || `${t.totalQuestions} Questions · ${t.duration} Minutes · ${t.totalMarks} Marks`,
        url: `/mock-tests/${t.slug}`,
      });
    }
  }

  // Search Topics
  if (!type || type === 'all' || type === 'topic') {
    const topics = await prisma.topic.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: cleanQuery, mode: 'insensitive' } },
          { description: { contains: cleanQuery, mode: 'insensitive' } },
        ],
      },
      include: {
        subject: {
          include: {
            exam: { select: { slug: true } },
          },
        },
      },
      take: 10,
    });

    for (const top of topics) {
      results.push({
        type: 'topic',
        id: top.id,
        title: top.name,
        description: top.description || `Study and practice ${top.name}`,
        url: `/practice/${top.slug}`,
      });
    }
  }

  // Search Questions
  if (!type || type === 'all' || type === 'question') {
    const questions = await prisma.question.findMany({
      where: {
        status: 'PUBLISHED',
        OR: [
          { text: { contains: cleanQuery, mode: 'insensitive' } },
          { explanation: { contains: cleanQuery, mode: 'insensitive' } },
        ],
      },
      include: {
        topic: { select: { slug: true } },
      },
      take: 10,
    });

    for (const q of questions) {
      results.push({
        type: 'question',
        id: q.id,
        title: q.text.slice(0, 100) + (q.text.length > 100 ? '...' : ''),
        description: q.explanation?.slice(0, 150) || `Difficulty: ${q.difficulty}`,
        url: q.topic ? `/practice/${q.topic.slug}` : `/practice`,
      });
    }
  }

  const total = results.length;
  const start = (page - 1) * pageSize;
  const paginated = results.slice(start, start + pageSize);

  return {
    results: paginated,
    total,
    page,
    pageSize,
    query: cleanQuery,
  };
}

export async function autocomplete(query: string, limit: number = 5) {
  const resp = await search(query, 'all', 1, limit);
  return resp.results;
}
