import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { notificationPreferenceSchema } from '@/lib/validations';

// ─── GET /api/preferences ────────────────────────────────────────────────────
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const prefs = await prisma.notificationPreference.findUnique({
    where: { userId: session.user.id },
  });

  // Return defaults if not yet configured
  return NextResponse.json(
    prefs ?? {
      emailEnabled: true,
      slackWebhook: null,
      reminderDays: [90, 60, 30, 7],
    },
  );
}

// ─── PUT /api/preferences ────────────────────────────────────────────────────
export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const result = notificationPreferenceSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: result.error.flatten() },
      { status: 422 },
    );
  }

  const { emailEnabled, slackWebhook, reminderDays } = result.data;

  const prefs = await prisma.notificationPreference.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      emailEnabled,
      slackWebhook: slackWebhook || null,
      reminderDays,
    },
    update: {
      emailEnabled,
      slackWebhook: slackWebhook || null,
      reminderDays,
    },
  });

  return NextResponse.json(prefs);
}
