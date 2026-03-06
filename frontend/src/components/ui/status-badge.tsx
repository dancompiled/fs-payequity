import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: 'green' | 'yellow' | 'red';
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const statusClasses = {
    green: 'bg-success text-success-foreground',
    yellow: 'bg-warning text-warning-foreground',
    red: 'bg-danger text-danger-foreground',
  };

  const statusLabels = {
    green: 'OK',
    yellow: 'Warnung',
    red: 'Kritisch',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
        statusClasses[status],
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-75" />
      {label || statusLabels[status]}
    </span>
  );
}
