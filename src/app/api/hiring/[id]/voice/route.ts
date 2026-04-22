import { db } from '@/lib/db';
import { requireAuth } from '@/lib/mysql/session';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAuth();
  if (!user) {
    return new Response('Not logged in', { status: 401 });
  }

  const { id } = await params;

  try {
    const application = await db.hiringApplication.findUnique({
      where: { id },
      select: { voiceNote: true, voiceNoteType: true },
    });

    if (!application) {
      return new Response('Not found', { status: 404 });
    }

    if (!application.voiceNote) {
      return new Response('No voice note', { status: 404 });
    }

    return new Response(application.voiceNote, {
      status: 200,
      headers: {
        'Content-Type': application.voiceNoteType || 'audio/mpeg',
        'Cache-Control': 'private, max-age=3600',
      },
    });

  } catch (err) {
    console.error('Voice fetch error:', err);
    return new Response('Server error', { status: 500 });
  }
}
