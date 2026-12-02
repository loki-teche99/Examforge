import { NextResponse } from 'next/server';
import { search } from '@/services/search.service';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q') || '';
    const type = searchParams.get('type') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const pageSize = parseInt(searchParams.get('pageSize') || '20', 10);

    const data = await search(q, type, page, pageSize);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
