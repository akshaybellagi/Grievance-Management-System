import React from 'react';
import { GrievanceStatus, Priority } from '@/types';
import { STATUSES, PRIORITIES } from '@/lib/utils/constants';
import { cn } from '@/lib/utils/cn';

interface StatusBadgeProps {
  status: GrievanceStatus;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  className,
}) => {
  const statusConfig = STATUSES.find((s) => s.value === status);

  if (!statusConfig) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        statusConfig.color,
        className
      )}
    >
      {statusConfig.label}
    </span>
  );
};

interface PriorityBadgeProps {
  priority: Priority;
  className?: string;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  className,
}) => {
  const priorityConfig = PRIORITIES.find((p) => p.value === priority);

  if (!priorityConfig) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        priorityConfig.color,
        className
      )}
    >
      {priorityConfig.label}
    </span>
  );
};
