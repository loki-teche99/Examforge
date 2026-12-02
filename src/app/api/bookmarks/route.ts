import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getUserBookmarks, addBookmark, removeBookmark } from '@/services/bookmark.service';

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const type = (searchParams.get('type') as any) || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);

    const bookmarks = await getUserBookmarks(session.user.id, type, page);

    return NextResponse.json({ success: true, ...bookmarks });
  } catch (error) {
    console.error('Get bookmarks error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { type, targetId } = body;

    if (!type || !targetId) {
      return NextResponse.json({ success: false, error: 'type and targetId are required' }, { status: 400 });
    }

    const bookmark = await addBookmark(session.user.id, type, targetId);

    return NextResponse.json({ success: true, data: bookmark }, { status: 201 });
  } catch (error) {
    console.error('Add bookmark error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
