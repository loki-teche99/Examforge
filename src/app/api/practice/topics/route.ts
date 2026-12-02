import { NextResponse } from 'next/server';
import { getPracticeTopics } from '@/services/practice.service';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const examSlug = searchParams.get('exam') || undefined;

    const topics = await getPracticeTopics(examSlug);
    return NextResponse.json({ success: true, data: topics });
  } catch (error) {
    console.error('Practice topics API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
