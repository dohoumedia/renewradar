import { Resend } from 'resend';
import { formatDate, formatCurrency } from '@/lib/dates';

// Lazily initialised so missing env vars surface at runtime, not at import time
let resendClient: Resend | null = null;

function getResend(): Resend {
  if (!resendClient) {
    if (!process.env.RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY environment variable is not set');
    }
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }
  return resendClient;
}

export interface RenewalReminderPayload {
  to: string;
  userName: string;
  vendorName: string;
  renewalDate: Date;
  daysUntilRenewal: number;
  contractValue?: number | null;
  noticePeriodDays: number;
}

/** Send a renewal reminder email via Resend. Returns true on success. */
export async function sendRenewalReminderEmail(
  payload: RenewalReminderPayload,
): Promise<boolean> {
  const {
    to,
    userName,
    vendorName,
    renewalDate,
    daysUntilRenewal,
    contractValue,
    noticePeriodDays,
  } = payload;

  const from = process.env.EMAIL_FROM ?? 'RenewRadar <notifications@renewradar.app>';
  const urgencyLabel =
    daysUntilRenewal <= 7 ? '🚨 Urgent' : daysUntilRenewal <= 30 ? '⚠️ Action needed' : '📅 Heads up';

  const valueNote = contractValue
    ? `<p>Contract value: <strong>${formatCurrency(contractValue)}/year</strong></p>`
    : '';

  const noticeLine =
    noticePeriodDays > 0
      ? `<p>Your contract requires <strong>${noticePeriodDays} days notice</strong> to cancel. ${
          daysUntilRenewal <= noticePeriodDays
            ? `<strong style="color:#dc2626;">You are within the notice window — act now if you want to cancel.</strong>`
            : `You have ${daysUntilRenewal - noticePeriodDays} days before the notice deadline.`
        }</p>`
      : '';

  const html = `
    <!DOCTYPE html>
    <html>
      <body style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#1f2937;">
        <h2 style="color:#2563eb;">RenewRadar</h2>
        <h3>${urgencyLabel}: ${vendorName} renews in ${daysUntilRenewal} day${daysUntilRenewal === 1 ? '' : 's'}</h3>
        <p>Hi ${userName || 'there'},</p>
        <p>This is a reminder that your contract with <strong>${vendorName}</strong> is scheduled to renew on <strong>${formatDate(renewalDate)}</strong> — that's <strong>${daysUntilRenewal} day${daysUntilRenewal === 1 ? '' : 's'} from now</strong>.</p>
        ${valueNote}
        ${noticeLine}
        <p>Log in to RenewRadar to review or update this contract:</p>
        <a href="${process.env.NEXTAUTH_URL}/dashboard" style="display:inline-block;background:#2563eb;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600;">Open Dashboard</a>
        <hr style="margin:32px 0;border:none;border-top:1px solid #e5e7eb;"/>
        <p style="color:#6b7280;font-size:12px;">You're receiving this because you have notifications enabled in RenewRadar. <a href="${process.env.NEXTAUTH_URL}/settings">Manage preferences</a>.</p>
      </body>
    </html>
  `;

  try {
    const resend = getResend();
    const { error } = await resend.emails.send({
      from,
      to,
      subject: `${urgencyLabel}: ${vendorName} renews in ${daysUntilRenewal} day${daysUntilRenewal === 1 ? '' : 's'}`,
      html,
    });

    if (error) {
      console.error('[email] Resend error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[email] Unexpected error:', err);
    return false;
  }
}
