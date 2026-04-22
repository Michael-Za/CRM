import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/mysql/session';

// GET - List all applications with pagination and stats
export async function GET(req: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: 'Not logged in' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = 25;
  const skip = (page - 1) * limit;
  const statusFilter = searchParams.get('status');
  const searchQuery = searchParams.get('search');

  try {
    // Build where clause
    const where: Record<string, unknown> = {};

    // Filter by tenant if not super admin
    if (user.role !== 'SUPER_ADMIN' && user.tenantId) {
      where.tenantId = user.tenantId;
    }

    if (statusFilter && statusFilter !== 'all') {
      where.status = statusFilter;
    }

    if (searchQuery) {
      where.OR = [
        { fullName: { contains: searchQuery } },
        { email: { contains: searchQuery } },
        { city: { contains: searchQuery } },
        { field: { contains: searchQuery } },
      ];
    }

    // Get stats
    const stats = await db.hiringApplication.groupBy({
      by: ['status'],
      where: { tenantId: user.tenantId || undefined },
      _count: true,
    });

    const statsFormatted = {
      total: await db.hiringApplication.count({ where: { tenantId: user.tenantId || undefined } }),
      new_count: stats.find(s => s.status === 'New')?._count || 0,
      reviewing_count: stats.find(s => s.status === 'Reviewing')?._count || 0,
      interview_count: stats.find(s => s.status === 'Interview')?._count || 0,
      hired_count: stats.find(s => s.status === 'Hired')?._count || 0,
      rejected_count: stats.find(s => s.status === 'Rejected')?._count || 0,
    };

    // Get applications
    const applications = await db.hiringApplication.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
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
        // Note: voiceNote is excluded for performance
      },
    });

    // Add has_voice flag
    const applicationsWithVoiceFlag = await Promise.all(
      applications.map(async (app) => {
        const fullApp = await db.hiringApplication.findUnique({
          where: { id: app.id },
          select: { voiceNote: true },
        });
        return {
          ...app,
          has_voice: fullApp?.voiceNote ? 1 : 0,
        };
      })
    );

    // Get total for pagination
    const total = await db.hiringApplication.count({ where });

    return NextResponse.json({
      stats: statsFormatted,
      applications: applicationsWithVoiceFlag,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      user,
    });

  } catch (error) {
    console.error('Hiring API error:', error);
    return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 });
  }
}
