'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';

interface Props {
  contractId: string;
  vendorName: string;
}

export function DeleteContractButton({ contractId, vendorName }: Props) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    setLoading(true);
    const res = await fetch(`/api/contracts/${contractId}`, { method: 'DELETE' });
    if (res.ok) {
      router.push('/dashboard');
      router.refresh();
    } else {
      alert('Failed to delete contract. Please try again.');
      setLoading(false);
    }
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-3">
        <p className="text-sm text-danger-700">
          Delete <strong>{vendorName}</strong>?
        </p>
        <Button variant="danger" size="sm" loading={loading} onClick={handleDelete}>
          Yes, delete
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setConfirming(false)} disabled={loading}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <Button variant="danger" size="sm" onClick={() => setConfirming(true)}>
      Delete contract
    </Button>
  );
}
