import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, Filter, Trash2, Edit, Eye } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { DataTable } from '@/components/shared/DataTable';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { CenteredLoading } from '@/components/shared/Loading';
import { usePageState } from '@/hooks/usePageState';
import { useToast } from '@/hooks/useToast';
import { useDebounce } from '@/hooks/useDebounce';
import type { ColumnDef } from '@tanstack/react-table';
import type { BaseEntity } from '@/types';

export interface CrudPageProps<T extends BaseEntity> {
  title: string;
  description?: string;
  createButtonLabel?: string;
  createRoute?: string;
  detailsRoute?: (id: string) => string;
  editRoute?: (id: string) => string;
  data: T[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error?: Error | null;
  columns: ColumnDef<T>[];
  totalItems?: number;
  totalPages?: number;
  onDelete?: (id: string) => Promise<void>;
  onBulkDelete?: (ids: string[]) => Promise<void>;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  headerActions?: React.ReactNode;
}

export function CrudPage<T extends BaseEntity>({
  title,
  description,
  createButtonLabel,
  createRoute,
  detailsRoute,
  editRoute,
  data,
  isLoading,
  isError,
  columns,
  onDelete,
  onBulkDelete,
  searchPlaceholder,
  onSearch,
  headerActions,
}: CrudPageProps<T>) {
  const { t } = useTranslation();
  const { t: tErrors } = useTranslation('errors');
  const { success, error: showError } = useToast();
  const { search, setSearch, selectedIds, setSelectedIds, clearSelection } =
    usePageState();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    onSearch?.(debouncedSearch);
  }, [debouncedSearch, onSearch]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
  };

  const handleDelete = async () => {
    if (!itemToDelete || !onDelete) return;

    setIsDeleting(true);
    try {
      await onDelete(itemToDelete);
      success(t('messages.deleteSuccess', 'Item deleted successfully'));
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    } catch {
      showError(t('messages.deleteError', 'Failed to delete item'));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0 || !onBulkDelete) return;

    setIsDeleting(true);
    try {
      await onBulkDelete(Array.from(selectedIds));
      success(
        t('messages.bulkDeleteSuccess', '{{count}} items deleted', {
          count: selectedIds.size,
        })
      );
      clearSelection();
    } catch {
      showError(t('messages.bulkDeleteError', 'Failed to delete items'));
    } finally {
      setIsDeleting(false);
    }
  };

  const confirmDelete = (id: string) => {
    setItemToDelete(id);
    setDeleteDialogOpen(true);
  };

  const actionColumn: ColumnDef<T> = {
    id: 'actions',
    header: t('table.actions'),
    cell: ({ row }) => {
      const item = row.original;
      return (
        <div className="flex items-center gap-1">
          {detailsRoute && (
            <Link
              to={detailsRoute(item.id)}
              className={buttonVariants({ variant: 'ghost', size: 'icon' })}
            >
              <Eye className="h-4 w-4" />
            </Link>
          )}
          {editRoute && (
            <Link
              to={editRoute(item.id)}
              className={buttonVariants({ variant: 'ghost', size: 'icon' })}
            >
              <Edit className="h-4 w-4" />
            </Link>
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => confirmDelete(item.id)}
            >
              <Trash2 className="text-destructive h-4 w-4" />
            </Button>
          )}
        </div>
      );
    },
  };

  const allColumns = [
    ...columns,
    ...(detailsRoute || editRoute || onDelete ? [actionColumn] : []),
  ];

  if (isLoading) {
    return (
      <div>
        <PageHeader title={title} description={description} />
        <CenteredLoading message={t('status.loading')} />
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <PageHeader title={title} description={description} />
        <Card>
          <CardContent className="py-10">
            <EmptyState
              icon={<Filter className="h-12 w-12" />}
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

  if (!data || data.length === 0) {
    return (
      <div>
        <PageHeader
          title={title}
          description={description}
          actions={
            createRoute ? (
              <Link
                to={createRoute}
                className={buttonVariants({
                  variant: 'default',
                  size: 'default',
                })}
              >
                <Plus className="mr-2 h-4 w-4" />
                {createButtonLabel || t('actions.create')}
              </Link>
            ) : undefined
          }
        />
        <Card>
          <CardContent className="py-10">
            <EmptyState
              title={t('messages.noData')}
              description={t('messages.noResults')}
              action={
                createRoute && (
                  <Link
                    to={createRoute}
                    className={buttonVariants({
                      variant: 'default',
                      size: 'default',
                    })}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    {createButtonLabel || t('actions.create')}
                  </Link>
                )
              }
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        actions={
          <div className="flex items-center gap-2">
            {headerActions}
            {createRoute && (
              <Link
                to={createRoute}
                className={buttonVariants({
                  variant: 'default',
                  size: 'default',
                })}
              >
                <Plus className="mr-2 h-4 w-4" />
                {createButtonLabel || t('actions.create')}
              </Link>
            )}
          </div>
        }
      />

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full max-w-sm">
              <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
              <Input
                placeholder={searchPlaceholder || t('actions.search')}
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-9"
              />
            </div>

            {selectedIds.size > 0 && onBulkDelete && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground text-sm">
                  {t('table.selected', { count: selectedIds.size })}
                </span>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleBulkDelete}
                  disabled={isDeleting}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  {t('actions.delete')}
                </Button>
                <Button variant="outline" size="sm" onClick={clearSelection}>
                  {t('actions.cancel')}
                </Button>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent>
          <DataTable
            data={data}
            columns={allColumns}
            isLoading={false}
            enableRowSelection={Boolean(onBulkDelete)}
            onRowSelectionChange={(selection) => {
              const ids = new Set<string>();
              Object.keys(selection).forEach((key) => {
                const index = Number(key);
                const item = data[index];
                if (item) {
                  ids.add(item.id);
                }
              });
              setSelectedIds(ids);
            }}
          />
        </CardContent>
      </Card>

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

export default CrudPage;
