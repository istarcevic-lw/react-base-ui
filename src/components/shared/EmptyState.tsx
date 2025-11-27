import type { ReactNode } from 'react';
import { FileQuestion, SearchX, Inbox, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

type EmptyStateVariant = 'default' | 'search' | 'error' | 'no-data';

interface EmptyStateProps {
  variant?: EmptyStateVariant;
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

const variantIcons: Record<EmptyStateVariant, ReactNode> = {
  default: <Inbox className="h-12 w-12" />,
  search: <SearchX className="h-12 w-12" />,
  error: <AlertCircle className="h-12 w-12" />,
  'no-data': <FileQuestion className="h-12 w-12" />,
};

export function EmptyState({
  variant = 'default',
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  const { t } = useTranslation();

  const defaultTitles: Record<EmptyStateVariant, string> = {
    default: t('messages.noData'),
    search: t('messages.noResults'),
    error: t('status.error'),
    'no-data': t('messages.noData'),
  };

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 text-center',
        className
      )}
    >
      <div className="text-muted-foreground mb-4">
        {icon || variantIcons[variant]}
      </div>
      <h3 className="text-lg font-semibold">
        {title || defaultTitles[variant]}
      </h3>
      {description && (
        <p className="text-muted-foreground mt-1 max-w-sm text-sm">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
