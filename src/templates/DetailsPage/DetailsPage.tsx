import type { ReactNode } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  Edit,
  Trash2,
  MoreHorizontal,
  Clock,
  Calendar,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { useToast } from '@/hooks/useToast';
import type { BaseEntity } from '@/types';

export interface DetailFieldProps {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function DetailField({
  label,
  value,
  icon,
  className,
}: DetailFieldProps) {
  return (
    <div className={cn('space-y-1', className)}>
      <dt className="text-muted-foreground flex items-center gap-2 text-sm font-medium">
        {icon}
        {label}
      </dt>
      <dd className="text-sm">{value || '—'}</dd>
    </div>
  );
}

export interface DetailSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function DetailSection({
  title,
  description,
  children,
  className,
}: DetailSectionProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">{children}</dl>
      </CardContent>
    </Card>
  );
}

export interface DetailsTab {
  id: string;
  label: string;
  content: ReactNode;
  badge?: string | number;
}

export interface DetailsPageProps<T extends BaseEntity> {
  data: T | null | undefined;
  isLoading: boolean;
  isError: boolean;
  error?: Error | null;
  title: string;
  subtitle?: string;
  backRoute: string;
  backLabel?: string;
  editRoute?: string;
  status?: {
    label: string;
    variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  };
  children?: ReactNode;
  tabs?: DetailsTab[];
  defaultTab?: string;
  onDelete?: (id: string) => Promise<void>;
  additionalActions?: ReactNode;
  showMetaInfo?: boolean;
}

export function DetailsPage<T extends BaseEntity>({
  data,
  isLoading,
  isError,
  title,
  subtitle,
  backRoute,
  backLabel,
  editRoute,
  status,
  children,
  tabs,
  defaultTab,
  onDelete,
  additionalActions,
  showMetaInfo = true,
}: DetailsPageProps<T>) {
  const { t } = useTranslation();
  const { t: tErrors } = useTranslation('errors');
  const { success, error: showError } = useToast();
  const navigate = useNavigate();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!data || !onDelete) return;

    setIsDeleting(true);
    try {
      await onDelete(data.id);
      success(t('messages.deleteSuccess', 'Item deleted successfully'));
      navigate({ to: backRoute });
    } catch {
      showError(t('messages.deleteError', 'Failed to delete item'));
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <Link
          to={backRoute}
          className={buttonVariants({ variant: 'ghost', size: 'default' })}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {backLabel || t('actions.back')}
        </Link>
        <Card>
          <CardContent className="py-10">
            <EmptyState
              title={tErrors('general.unexpected')}
              description={tErrors('general.serverError')}
              action={
                <Button onClick={() => window.location.reload()}>
                  {t('actions.refresh')}
                </Button>
              }
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <Link
          to={backRoute}
          className={buttonVariants({ variant: 'ghost', size: 'default' })}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {backLabel || t('actions.back')}
        </Link>
        <Card>
          <CardContent className="py-10">
            <EmptyState
              title={t('errors.notFound.title')}
              description={t('errors.notFound.message')}
              action={
                <Link
                  to={backRoute}
                  className={buttonVariants({
                    variant: 'default',
                    size: 'default',
                  })}
                >
                  {t('errors.notFound.backHome')}
                </Link>
              }
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <Link
            to={backRoute}
            className={buttonVariants({
              variant: 'ghost',
              size: 'sm',
              className: 'mb-2 -ml-2',
            })}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {backLabel || t('actions.back')}
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{title}</h1>
            {status && (
              <Badge variant={status.variant || 'default'}>
                {status.label}
              </Badge>
            )}
          </div>
          {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          {additionalActions}

          {editRoute && (
            <Link
              to={editRoute}
              className={buttonVariants({
                variant: 'outline',
                size: 'default',
              })}
            >
              <Edit className="mr-2 h-4 w-4" />
              {t('actions.edit')}
            </Link>
          )}

          {onDelete && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => setDeleteDialogOpen(true)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  {t('actions.delete')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {tabs && tabs.length > 0 ? (
        <Tabs defaultValue={defaultTab || tabs[0].id}>
          <TabsList>
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="flex items-center gap-2"
              >
                {tab.label}
                {tab.badge !== undefined && (
                  <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                    {tab.badge}
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map((tab) => (
            <TabsContent key={tab.id} value={tab.id} className="mt-4">
              {tab.content}
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        children
      )}

      {showMetaInfo && (
        <Card className="bg-muted/50">
          <CardContent className="flex flex-wrap gap-6 py-4">
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4" />
              <span>Created: {formatDate(data.createdAt)}</span>
            </div>
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4" />
              <span>Updated: {formatDate(data.updatedAt)}</span>
            </div>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={t('messages.confirmDelete')}
        description={t(
          'messages.deleteWarning',
          'This action cannot be undone.'
        )}
        confirmLabel={t('actions.delete')}
        cancelLabel={t('actions.cancel')}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        variant="destructive"
      />
    </div>
  );
}

export default DetailsPage;
