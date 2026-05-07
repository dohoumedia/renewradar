'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Contract } from '@prisma/client';
import { contractSchema, type ContractInput } from '@/lib/validations';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

// Note: zodResolver is from @hookform/resolvers — add to package.json
// "dependencies": { "@hookform/resolvers": "^3.4.0" }

interface ContractFormProps {
  defaultValues?: Partial<Contract>;
  contractId?: string;
}

export function ContractForm({ defaultValues, contractId }: ContractFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState('');
  const isEditing = !!contractId;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContractInput>({
    resolver: zodResolver(contractSchema),
    defaultValues: {
      vendorName: defaultValues?.vendorName ?? '',
      description: defaultValues?.description ?? '',
      contractValue: defaultValues?.contractValue ?? undefined,
      renewalDate: defaultValues?.renewalDate
        ? new Date(defaultValues.renewalDate).toISOString().split('T')[0] as unknown as Date
        : undefined,
      noticePeriodDays: defaultValues?.noticePeriodDays ?? 30,
      notes: defaultValues?.notes ?? '',
      status: (defaultValues?.status as ContractInput['status']) ?? 'ACTIVE',
    },
  });

  async function onSubmit(data: ContractInput) {
    setServerError('');
    const url = isEditing ? `/api/contracts/${contractId}` : '/api/contracts';
    const method = isEditing ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setServerError(json?.error ?? 'Something went wrong. Please try again.');
      return;
    }

    router.push('/dashboard');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {serverError && (
        <div className="rounded-lg border border-danger-200 bg-danger-50 p-3 text-sm text-danger-700">
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label="Vendor / service name"
            placeholder="e.g. Salesforce, AWS, Adobe"
            required
            error={errors.vendorName?.message}
            {...register('vendorName')}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Description <span className="text-gray-400">(optional)</span>
          </label>
          <textarea
            className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            rows={2}
            placeholder="What does this contract cover?"
            {...register('description')}
          />
        </div>

        <Input
          label="Annual contract value"
          type="number"
          min={0}
          step={0.01}
          placeholder="e.g. 1200"
          hint="Optional — used for value-at-risk stats"
          error={errors.contractValue?.message}
          {...register('contractValue', { valueAsNumber: true })}
        />

        <Input
          label="Renewal date"
          type="date"
          required
          error={errors.renewalDate?.message}
          {...register('renewalDate')}
        />

        <Input
          label="Notice period (days)"
          type="number"
          min={0}
          max={365}
          hint="Days required to cancel before renewal"
          error={errors.noticePeriodDays?.message}
          {...register('noticePeriodDays', { valueAsNumber: true })}
        />

        {isEditing && (
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Status</label>
            <select
              className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              {...register('status')}
            >
              <option value="ACTIVE">Active</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="RENEWED">Renewed</option>
              <option value="EXPIRED">Expired</option>
            </select>
          </div>
        )}

        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Notes <span className="text-gray-400">(optional)</span>
          </label>
          <textarea
            className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            rows={3}
            placeholder="Contact info, login details, cancellation process…"
            {...register('notes')}
          />
          <p className="mt-1 text-xs text-gray-500">
            Do not store passwords or payment info here.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-gray-200 pt-6">
        <Button type="submit" loading={isSubmitting}>
          {isEditing ? 'Save changes' : 'Add contract'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
