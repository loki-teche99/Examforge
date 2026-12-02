import 'server-only';
import { prisma } from '@/lib/db';
import type { BookmarkType } from '@prisma/client';

export async function getUserBookmarks(userId: string, type?: BookmarkType, page: number = 1) {
  const skip = (page - 1) * 20;
  const where: any = { userId };
  if (type) where.type = type;

  const [total, bookmarks] = await Promise.all([
    prisma.bookmark.count({ where }),
    prisma.bookmark.findMany({
      where,
      skip,
      take: 20,
      include: {
        question: {
          include: { options: true, topic: true },
        },
        topic: {
          include: { subject: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const items = bookmarks.map((b) => {
    let title = 'Bookmark';
    let description = '';
    let link = '/bookmarks';

    if (b.question) {
      title = b.question.text.slice(0, 80) + '...';
      description = `Difficulty: ${b.question.difficulty} · Marks: ${b.question.marks}`;
      link = b.question.topic ? `/practice/${b.question.topic.slug}` : '/practice';
    } else if (b.topic) {
      title = b.topic.name;
      description = b.topic.subject ? `Subject: ${b.topic.subject.name}` : 'Topic Practice';
      link = `/practice/${b.topic.slug}`;
    }

    return {
      id: b.id,
      type: b.type,
      title,
      description,
      link,
      createdAt: b.createdAt.toISOString(),
    };
  });

  return {
    data: items,
    total,
    page,
    pageSize: 20,
  };
}

export async function addBookmark(
  userId: string,
  type: BookmarkType,
  targetId: string
) {
  const data: any = {
    userId,
    type,
  };

  if (type === 'QUESTION') data.questionId = targetId;
  else if (type === 'TOPIC') data.topicId = targetId;
  else if (type === 'MOCK_TEST') data.mockTestId = targetId;

  return prisma.bookmark.create({
    data,
  });
}

export async function removeBookmark(userId: string, bookmarkId: string) {
  return prisma.bookmark.deleteMany({
    where: { id: bookmarkId, userId },
  });
}

export async function isBookmarked(userId: string, type: BookmarkType, targetId: string) {
  const where: any = { userId, type };
  if (type === 'QUESTION') where.questionId = targetId;
  else if (type === 'TOPIC') where.topicId = targetId;
  else if (type === 'MOCK_TEST') where.mockTestId = targetId;

  const count = await prisma.bookmark.count({ where });
  return count > 0;
}
