import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { submitAttempt } from '@/services/test.service';

export async function POST(
  req: Request,
  props: { params: Promise<{ attemptId: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { attemptId } = await props.params;
    let responses = undefined;
    try {
      const body = await req.json();
      responses = body.responses;
    } catch {
      // Body might be empty, which is fine
    }

    const result = await submitAttempt(attemptId, session.user.id, responses);

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    console.error('Submit test error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to submit test' },
      { status: 400 }
    );
  }
}
