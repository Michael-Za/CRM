import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/mysql/session';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: 'Not logged in' }, { status: 401 });
  }

  const { id } = await params;
  const { status } = await req.json();

  const allowed = ['New', 'Reviewing', 'Interview', 'Offered', 'Hired', 'Rejected', 'Archived'];
  if (!allowed.includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  try {
    const application = await db.hiringApplication.update({
      where: { id },
      data: {
        status,
        reviewedBy: user.id,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, application });
  } catch (err) {
    console.error('Status update error:', err);
    return NextResponse.json({ error: 'DB error' }, { status: 500 });
  }
}
