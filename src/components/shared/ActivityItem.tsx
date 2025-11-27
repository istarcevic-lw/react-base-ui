import type { ReactNode } from 'react';

export interface ActivityItemProps {
  id?: string;
  title: string;
  description: string;
  timestamp: string;
  icon?: ReactNode;
}

export function ActivityItem({
  title,
  description,
  timestamp,
  icon,
}: ActivityItemProps) {
  return (
    <div className="flex items-start gap-4 py-3">
      {icon && (
        <div className="bg-muted flex h-8 w-8 items-center justify-center rounded-full">
          {icon}
        </div>
      )}
      <div className="flex-1 space-y-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
      <time className="text-muted-foreground text-sm">{timestamp}</time>
    </div>
  );
}
