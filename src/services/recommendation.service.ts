import 'server-only';
import { prisma } from '@/lib/db';

export async function getRecommendations(userId: string) {
  return [];
}

export async function getWeakTopicPractice(userId: string) {
  return [];
}

export async function getSuggestedTests(userId: string) {
  return [];
}
