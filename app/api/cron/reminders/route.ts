import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { daysUntil, dueReminderWindows } from '@/lib/dates';
import { sendRenewalReminderEmail } from '@/lib/email';
import { sendSlackReminder } from '@/lib/slack';

/**
 * GET /api/cron/reminders
 *
 * Invoked daily by Vercel Cron (configured in vercel.json).
 * Scans all active contracts, finds those with a reminder window due today,
 * and sends email / Slack notifications.
 *
 * Security: requires the Authorization header with CRON_SECRET.
 * Vercel sets this automatically when invoking cron jobs.
 */
export async function GET(req: NextRequest) {
  // Verify cron secret — prevents external actors from triggering mass emails
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const dashboardUrl = `${process.env.NEXTAUTH_URL}/dashboard`;

  // Fetch all active contracts with their owner and notification preferences
  const contracts = await prisma.contract.findMany({
    where: { status: 'ACTIVE' },
    include: {
      user: {
        include: { preferences: true },
      },
    },
  });

  let emailsSent = 0;
  let slackSent = 0;
  let errors = 0;

  for (const contract of contracts) {
    const { user } = contract;
    if (!user?.email) continue;

    const prefs = user.preferences;
    const windows: number[] = prefs?.reminderDays
      ? (prefs.reminderDays as number[])
      : [90, 60, 30, 7];

    const daysLeft = daysUntil(contract.renewalDate);
    const dueWindows = dueReminderWindows(contract.renewalDate, windows);

    if (dueWindows.length === 0) continue;

    for (const window of dueWindows) {
      // Check if we've already sent this notification today (idempotency guard)
      const alreadySent = await prisma.notificationLog.findFirst({
        where: {
          contractId: contract.id,
          daysBeforeRenewal: window,
          sentAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      });
      if (alreadySent) continue;

      // ── Email notification ──────────────────────────────────────────────
      if (prefs?.emailEnabled !== false) {
        const success = await sendRenewalReminderEmail({
          to: user.email,
          userName: user.name ?? '',
          vendorName: contract.vendorName,
          renewalDate: contract.renewalDate,
          daysUntilRenewal: daysLeft,
          contractValue: contract.contractValue,
          noticePeriodDays: contract.noticePeriodDays,
        });

        await prisma.notificationLog.create({
          data: {
            contractId: contract.id,
            channel: 'EMAIL',
            daysBeforeRenewal: window,
            success,
            errorMessage: success ? null : 'Email send failed',
          },
        });

        if (success) emailsSent++;
        else errors++;
      }

      // ── Slack notification ──────────────────────────────────────────────
      if (prefs?.slackWebhook) {
        const success = await sendSlackReminder({
          webhookUrl: prefs.slackWebhook,
          vendorName: contract.vendorName,
          renewalDate: contract.renewalDate,
          daysUntilRenewal: daysLeft,
          contractValue: contract.contractValue,
          noticePeriodDays: contract.noticePeriodDays,
          dashboardUrl,
        });

        await prisma.notificationLog.create({
          data: {
            contractId: contract.id,
            channel: 'SLACK',
            daysBeforeRenewal: window,
            success,
            errorMessage: success ? null : 'Slack webhook failed',
          },
        });

        if (success) slackSent++;
        else errors++;
      }
    }
  }

  // Never log any PII — just counts
  console.log(
    `[cron/reminders] contracts scanned: ${contracts.length}, emails: ${emailsSent}, slack: ${slackSent}, errors: ${errors}`,
  );

  return NextResponse.json({
    ok: true,
    contractsScanned: contracts.length,
    emailsSent,
    slackSent,
    errors,
  });
}
