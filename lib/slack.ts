import { formatDate, formatCurrency } from '@/lib/dates';

export interface SlackReminderPayload {
  webhookUrl: string;
  vendorName: string;
  renewalDate: Date;
  daysUntilRenewal: number;
  contractValue?: number | null;
  noticePeriodDays: number;
  dashboardUrl: string;
}

/** Post a renewal reminder to a Slack incoming webhook. Returns true on success. */
export async function sendSlackReminder(payload: SlackReminderPayload): Promise<boolean> {
  const {
    webhookUrl,
    vendorName,
    renewalDate,
    daysUntilRenewal,
    contractValue,
    noticePeriodDays,
    dashboardUrl,
  } = payload;

  const urgencyEmoji = daysUntilRenewal <= 7 ? '🚨' : daysUntilRenewal <= 30 ? '⚠️' : '📅';
  const withinNotice = noticePeriodDays > 0 && daysUntilRenewal <= noticePeriodDays;

  const fields = [
    { type: 'mrkdwn', text: `*Vendor:*\n${vendorName}` },
    { type: 'mrkdwn', text: `*Renews:*\n${formatDate(renewalDate)}` },
    { type: 'mrkdwn', text: `*Days until renewal:*\n${daysUntilRenewal}` },
    ...(contractValue
      ? [{ type: 'mrkdwn', text: `*Contract value:*\n${formatCurrency(contractValue)}/yr` }]
      : []),
    ...(noticePeriodDays > 0
      ? [
          {
            type: 'mrkdwn',
            text: `*Notice period:*\n${noticePeriodDays} days${withinNotice ? ' ← *within notice window!*' : ''}`,
          },
        ]
      : []),
  ];

  const body = {
    blocks: [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: `${urgencyEmoji} Contract renewal reminder: ${vendorName}`,
          emoji: true,
        },
      },
      {
        type: 'section',
        fields,
      },
      ...(withinNotice
        ? [
            {
              type: 'section',
              text: {
                type: 'mrkdwn',
                text: `*:rotating_light: You are within the ${noticePeriodDays}-day notice period. Cancel now if you don't want to renew.*`,
              },
            },
          ]
        : []),
      {
        type: 'actions',
        elements: [
          {
            type: 'button',
            text: { type: 'plain_text', text: 'Open Dashboard', emoji: true },
            url: dashboardUrl,
            style: 'primary',
          },
        ],
      },
    ],
  };

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      console.error('[slack] Webhook returned non-OK status:', res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[slack] Unexpected error:', err);
    return false;
  }
}
