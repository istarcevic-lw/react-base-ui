import { useTranslation } from 'react-i18next';
import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { CrudPage } from '@/templates/CrudPage';
import { usePageState } from '@/hooks/usePageState';
import { useToast } from '@/hooks/useToast';
import { formatCurrency, formatDate, truncate } from '@/lib/utils';
import {
  useResources,
  useDeleteResource,
  useBulkDeleteResources,
} from '../api';
import type { Resource, ResourceStatus } from '../types';

const statusVariants: Record<
  ResourceStatus,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  active: 'default',
  inactive: 'secondary',
  pending: 'outline',
  archived: 'destructive',
};

export function ResourcesList() {
  const { t } = useTranslation('common');
  const { success, error } = useToast();
  const { queryParams, setSearch } = usePageState({ initialPageSize: 10 });

  const {
    data,
    isLoading,
    isError,
    error: fetchError,
  } = useResources(queryParams);

  const deleteResource = useDeleteResource();
  const bulkDeleteResources = useBulkDeleteResources();

  const handleDelete = async (id: string) => {
    try {
      await deleteResource.mutateAsync(id);
      success(t('messages.deleteSuccess', 'Resource deleted'));
    } catch {
      error(t('messages.deleteError', 'Failed to delete resource'));
      throw new Error('Delete failed');
    }
  };

  const handleBulkDelete = async (ids: string[]) => {
    try {
      await bulkDeleteResources.mutateAsync(ids);
      success(
        t('messages.bulkDeleteSuccess', '{{count}} resources deleted', {
          count: ids.length,
        })
      );
    } catch {
      error(t('messages.bulkDeleteError', 'Failed to delete resources'));
      throw new Error('Bulk delete failed');
    }
  };

  const columns: ColumnDef<Resource>[] = [
    {
      accessorKey: 'name',
      header: t('resources.fields.name', 'Name'),
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.name}</p>
          {row.original.description && (
            <p className="text-muted-foreground text-sm">
              {truncate(row.original.description, 50)}
            </p>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: t('resources.fields.status', 'Status'),
      cell: ({ row }) => (
        <Badge variant={statusVariants[row.original.status]}>
          {row.original.status}
        </Badge>
      ),
    },
    {
      accessorKey: 'category',
      header: t('resources.fields.category', 'Category'),
    },
    {
      accessorKey: 'price',
      header: t('resources.fields.price', 'Price'),
      cell: ({ row }) => formatCurrency(row.original.price),
    },
    {
      accessorKey: 'quantity',
      header: t('resources.fields.quantity', 'Quantity'),
    },
    {
      accessorKey: 'updatedAt',
      header: t('resources.fields.updatedAt', 'Last Updated'),
      cell: ({ row }) => formatDate(row.original.updatedAt),
    },
  ];

  return (
    <CrudPage<Resource>
      title={t('navigation.resources')}
      description={t(
        'resources.description',
        'Manage your resources inventory'
      )}
      createButtonLabel={t('resources.addResource', 'Add Resource')}
      createRoute="/resources/new"
      detailsRoute={(id) => `/resources/${id}`}
      editRoute={(id) => `/resources/${id}/edit`}
      data={data?.data}
      isLoading={isLoading}
      isError={isError}
      error={fetchError}
      columns={columns}
      totalItems={data?.meta.totalItems}
      totalPages={data?.meta.totalPages}
      onDelete={handleDelete}
      onBulkDelete={handleBulkDelete}
      searchPlaceholder={t(
        'resources.searchPlaceholder',
        'Search resources...'
      )}
      onSearch={setSearch}
    />
  );
}

export default ResourcesList;
