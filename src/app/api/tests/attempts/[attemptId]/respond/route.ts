import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { saveResponses } from '@/services/test.service';

export async function PUT(
  req: Request,
  props: { params: Promise<{ attemptId: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { attemptId } = await props.params;
    const body = await req.json();
    const responses = body.responses || {};

    await saveResponses(attemptId, session.user.id, responses);

    return NextResponse.json({ success: true, message: 'Responses saved' });
  } catch (error: any) {
    console.error('Save response error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to save responses' },
      { status: 400 }
    );
  }
}
