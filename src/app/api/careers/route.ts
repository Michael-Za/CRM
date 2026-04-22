import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { notifyNewApplication } from '@/lib/mysql/mailer';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://elitepartnersus.com',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// Handle OPTIONS for CORS preflight
export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

// Handle POST - receive career application
export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Extract fields (supporting multiple field name formats)
    const fullName = body.fullName || body.full_name;
    const email = body.email;
    const phone = body.phone || body.whatsapp;
    const age = body.age ? parseInt(body.age) : null;
    const city = body.city;
    const linkedin = body.linkedin;
    const education = body.education;
    const currentStatus = body.currentStatus || body.current_status;
    const field = body.field;
    const expertiseLevel = body.expertiseLevel || body.expertise_level;
    const experience = body.experience || body.work_experience;
    const englishLevel = body.englishLevel || body.english_level;
    const skills = Array.isArray(body.skills) ? body.skills.join(',') : (body.other_skills || '');
    const notes = body.notes || body.cover_message;

    // File attachments
    const voiceNoteBase64 = body.voiceNoteBase64;
    const voiceNoteName = body.voiceNoteName;
    const voiceNoteType = body.voiceNoteType;
    const videoUrl = body.videoUrl || body.video_url;

    if (!fullName || !email) {
      return NextResponse.json(
        { success: false, error: 'Name and email are required' },
        { status: 400, headers: corsHeaders }
      );
    }

    // Check for duplicate email
    const existing = await db.hiringApplication.findFirst({
      where: { email }
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'This email has already submitted an application.' },
        { status: 409, headers: corsHeaders }
      );
    }

    // Get Elite Partners tenant ID
    const tenant = await db.tenant.findFirst({
      where: { slug: 'elite-partners' }
    });

    if (!tenant) {
      return NextResponse.json(
        { success: false, error: 'Tenant not found. Please run database seed.' },
        { status: 500, headers: corsHeaders }
      );
    }

    // Create application
    const application = await db.hiringApplication.create({
      data: {
        fullName,
        email,
        phone,
        age,
        city,
        linkedin,
        education,
        currentStatus,
        field,
        expertiseLevel,
        experience,
        englishLevel,
        skills,
        notes,
        voiceNote: voiceNoteBase64 ? Buffer.from(voiceNoteBase64, 'base64') : null,
        voiceNoteName,
        voiceNoteType,
        videoUrl,
        status: 'New',
        tenantId: tenant.id,
      }
    });

    // Send notification email (non-blocking)
    notifyNewApplication({
      full_name: fullName,
      email,
      whatsapp: phone || undefined,
      city: city || undefined,
      field: field || undefined,
      expertise_level: expertiseLevel || undefined,
    }).catch((err) => console.error('Mail error:', err.message));

    return NextResponse.json(
      { success: true, id: application.id },
      { status: 200, headers: corsHeaders }
    );

  } catch (err) {
    console.error('Careers API error:', err);
    return NextResponse.json(
      { success: false, error: 'Database error. Please try again.' },
      { status: 500, headers: corsHeaders }
    );
  }
}
