import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/mysql/session';

export async function GET(req: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: 'Not logged in' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';

  try {
    // Build where clause
    const where: Record<string, unknown> = {};

    // Filter by tenant if not super admin
    if (user.role !== 'SUPER_ADMIN' && user.tenantId) {
      where.tenantId = user.tenantId;
    }

    if (status && status !== 'All') {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { email: { contains: search } },
        { field: { contains: search } },
      ];
    }

    const applications = await db.hiringApplication.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        fullName: true,
        email: true,
        phone: true,
        city: true,
        field: true,
        expertiseLevel: true,
        englishLevel: true,
        skills: true,
        status: true,
        createdAt: true,
      },
    });

    // Build CSV
    const csvRows = [
      ['Full Name', 'Email', 'Phone', 'City', 'Field', 'Expertise', 'English', 'Skills', 'Status', 'Applied Date'].join(','),
    ];

    for (const app of applications) {
      const values = [
        escapeCsv(app.fullName || ''),
        escapeCsv(app.email || ''),
        escapeCsv(app.phone || ''),
        escapeCsv(app.city || ''),
        escapeCsv(app.field || ''),
        escapeCsv(app.expertiseLevel || ''),
        escapeCsv(app.englishLevel || ''),
        escapeCsv(app.skills || ''),
        escapeCsv(app.status || ''),
        escapeCsv(app.createdAt?.toISOString() || ''),
      ];
      csvRows.push(values.join(','));
    }

    const csv = csvRows.join('\n');

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="elite-applications.csv"',
      },
    });

  } catch (err) {
    console.error('Export error:', err);
    return NextResponse.json({ error: 'Export failed' }, { status: 500 });
  }
}

function escapeCsv(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
