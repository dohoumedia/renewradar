import { z } from 'zod';

export const contractSchema = z.object({
  vendorName: z
    .string()
    .min(1, 'Vendor name is required')
    .max(100, 'Vendor name must be 100 characters or fewer'),
  description: z.string().max(500).optional().nullable(),
  contractValue: z
    .number({ invalid_type_error: 'Must be a number' })
    .positive('Must be a positive number')
    .optional()
    .nullable(),
  renewalDate: z.coerce
    .date({ required_error: 'Renewal date is required' })
    .refine((d) => d > new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), {
      message: 'Renewal date seems too far in the past',
    }),
  noticePeriodDays: z
    .number({ invalid_type_error: 'Must be a number' })
    .int()
    .min(0)
    .max(365)
    .default(30),
  status: z.enum(['ACTIVE', 'CANCELLED', 'RENEWED', 'EXPIRED']).default('ACTIVE'),
  notes: z.string().max(2000).optional().nullable(),
});

export type ContractInput = z.infer<typeof contractSchema>;

export const notificationPreferenceSchema = z.object({
  emailEnabled: z.boolean().default(true),
  slackWebhook: z
    .string()
    .url('Must be a valid URL')
    .startsWith('https://hooks.slack.com/', 'Must be a Slack webhook URL')
    .optional()
    .nullable()
    .or(z.literal('')),
  reminderDays: z
    .array(z.number().int().min(1).max(365))
    .min(1, 'Select at least one reminder window')
    .default([90, 60, 30, 7]),
});

export type NotificationPreferenceInput = z.infer<typeof notificationPreferenceSchema>;
