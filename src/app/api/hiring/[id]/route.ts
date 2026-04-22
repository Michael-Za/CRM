import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/mysql/session';

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: 'Admin only' }, { status: 403 });
  }

  const { id } = await params;

  try {
    await db.hiringApplication.delete({
      where: { id }
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Delete error:', err);
    return NextResponse.json({ error: 'DB error' }, { status: 500 });
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: 'Admin only' }, { status: 403 });
  }

  const { id } = await params;

  try {
    const application = await db.hiringApplication.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        age: true,
        city: true,
        linkedin: true,
        education: true,
        currentStatus: true,
        field: true,
        expertiseLevel: true,
        experience: true,
        englishLevel: true,
        skills: true,
        notes: true,
        voiceNoteName: true,
        voiceNoteType: true,
        videoUrl: true,
        status: true,
        createdAt: true,
        reviewedBy: true,
        reviewedAt: true,
        internalNotes: true,
      },
    });

    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    return NextResponse.json({ application });
  } catch (err) {
    console.error('Get error:', err);
    return NextResponse.json({ error: 'DB error' }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: 'Admin only' }, { status: 403 });
  }

  const { id } = await params;

  try {
    const body = await req.json();
    const { internalNotes } = body;

    const application = await db.hiringApplication.update({
      where: { id },
      data: {
        internalNotes,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, application });
  } catch (err) {
    console.error('Update error:', err);
    return NextResponse.json({ error: 'DB error' }, { status: 500 });
  }
}
