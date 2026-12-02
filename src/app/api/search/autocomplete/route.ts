import { NextResponse } from 'next/server';
import { autocomplete } from '@/services/search.service';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q') || '';
    const limit = parseInt(searchParams.get('limit') || '5', 10);

    const suggestions = await autocomplete(q, limit);

    return NextResponse.json({ success: true, data: suggestions });
  } catch (error) {
    console.error('Autocomplete error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
