'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { notificationPreferenceSchema, type NotificationPreferenceInput } from '@/lib/validations';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const REMINDER_OPTIONS = [
  { value: 90, label: '90 days' },
  { value: 60, label: '60 days' },
  { value: 30, label: '30 days' },
  { value: 14, label: '14 days' },
  { value: 7, label: '7 days' },
  { value: 3, label: '3 days' },
  { value: 1, label: '1 day' },
];

interface SettingsFormProps {
  defaultValues: NotificationPreferenceInput;
  userEmail: string;
}

export function SettingsForm({ defaultValues, userEmail }: SettingsFormProps) {
  const [saved, setSaved] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<NotificationPreferenceInput>({
    resolver: zodResolver(notificationPreferenceSchema),
    defaultValues,
  });

  const emailEnabled = watch('emailEnabled');

  async function onSubmit(data: NotificationPreferenceInput) {
    setServerError('');
    setSaved(false);

    const res = await fetch('/api/preferences', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setServerError(json?.error ?? 'Failed to save. Please try again.');
    } else {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {serverError && (
        <div className="rounded-lg border border-danger-200 bg-danger-50 p-3 text-sm text-danger-700">
          {serverError}
        </div>
      )}

      {/* Email */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-gray-900">Email notifications</h3>
            <p className="text-xs text-gray-500 mt-0.5">Reminders sent to {userEmail}</p>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input type="checkbox" className="peer sr-only" {...register('emailEnabled')} />
            <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-brand-600 peer-checked:after:translate-x-full peer-focus:outline-none" />
          </label>
        </div>
      </div>

      {/* Slack */}
      <div>
        <Input
          label="Slack webhook URL"
          type="url"
          placeholder="https://hooks.slack.com/services/..."
          hint="Optional — post reminders to a Slack channel"
          error={errors.slackWebhook?.message}
          {...register('slackWebhook')}
        />
      </div>

      {/* Reminder windows */}
      <div>
        <p className="mb-3 text-sm font-medium text-gray-700">
          Remind me before renewal <span className="text-danger-600">*</span>
        </p>
        {errors.reminderDays && (
          <p className="mb-2 text-xs text-danger-600">{errors.reminderDays.message}</p>
        )}
        <Controller
          name="reminderDays"
          control={control}
          render={({ field }) => (
            <div className="flex flex-wrap gap-2">
              {REMINDER_OPTIONS.map((opt) => {
                const checked = field.value?.includes(opt.value) ?? false;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      const next = checked
                        ? field.value.filter((v) => v !== opt.value)
                        : [...(field.value ?? []), opt.value].sort((a, b) => b - a);
                      field.onChange(next);
                    }}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      checked
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
        />
      </div>

      <div className="flex items-center gap-3 border-t border-gray-200 pt-6">
        <Button type="submit" loading={isSubmitting}>
          Save preferences
        </Button>
        {saved && (
          <span className="text-sm font-medium text-success-600">✓ Saved</span>
        )}
      </div>
    </form>
  );
}
