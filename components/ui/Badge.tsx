import { cn } from '@/lib/cn';
import type { UrgencyLevel } from '@/lib/dates';

const urgencyStyles: Record<UrgencyLevel, string> = {
  critical: 'bg-danger-100 text-danger-700 border border-danger-200',
  warning: 'bg-warning-100 text-warning-700 border border-warning-200',
  upcoming: 'bg-brand-100 text-brand-700 border border-brand-200',
  ok: 'bg-success-100 text-success-700 border border-success-200',
  expired: 'bg-gray-100 text-gray-600 border border-gray-200',
};

const urgencyLabels: Record<UrgencyLevel, string> = {
  critical: 'Critical',
  warning: 'Warning',
  upcoming: 'Upcoming',
  ok: 'OK',
  expired: 'Expired',
};

export function UrgencyBadge({ level }: { level: UrgencyLevel }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        urgencyStyles[level],
      )}
    >
      {urgencyLabels[level]}
    </span>
  );
}

// Generic status badge for contract statuses
type StatusVariant = 'default' | 'success' | 'warning' | 'danger' | 'neutral';

interface BadgeProps {
  children: React.ReactNode;
  variant?: StatusVariant;
  className?: string;
}

const variantStyles: Record<StatusVariant, string> = {
  default: 'bg-brand-100 text-brand-700',
  success: 'bg-success-100 text-success-700',
  warning: 'bg-warning-100 text-warning-700',
  danger: 'bg-danger-100 text-danger-700',
  neutral: 'bg-gray-100 text-gray-700',
};

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
