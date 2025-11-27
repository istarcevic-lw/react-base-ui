import { useTranslation } from 'react-i18next';
import { useParams } from '@tanstack/react-router';
import { Package, Tag, DollarSign, Hash } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  DetailsPage,
  DetailSection,
  DetailField,
} from '@/templates/DetailsPage';
import { useToast } from '@/hooks/useToast';
import { formatCurrency } from '@/lib/utils';
import { useResource, useDeleteResource } from '../api';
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

export function ResourceDetails() {
  const { t } = useTranslation('common');
  const { success, error } = useToast();
  const { resourceId } = useParams({ strict: false });

  const {
    data,
    isLoading,
    isError,
    error: fetchError,
  } = useResource(resourceId || '');

  const deleteResource = useDeleteResource();

  const handleDelete = async (id: string) => {
    try {
      await deleteResource.mutateAsync(id);
      success(t('messages.deleteSuccess', 'Resource deleted'));
    } catch {
      error(t('messages.deleteError', 'Failed to delete resource'));
      throw new Error('Delete failed');
    }
  };

  const tabs = data
    ? [
        {
          id: 'overview',
          label: t('resources.details.tabs.overview', 'Overview'),
          content: (
            <div className="space-y-6">
              <DetailSection
                title={t(
                  'resources.details.sections.basicInfo',
                  'Basic Information'
                )}
                description={t(
                  'resources.details.sections.basicInfoDescription',
                  'Core resource details'
                )}
              >
                <DetailField
                  label={t('resources.fields.name', 'Name')}
                  value={data.name}
                  icon={<Package className="h-4 w-4" />}
                />
                <DetailField
                  label={t('resources.fields.category', 'Category')}
                  value={data.category}
                  icon={<Tag className="h-4 w-4" />}
                />
                <DetailField
                  label={t('resources.fields.price', 'Price')}
                  value={formatCurrency(data.price)}
                  icon={<DollarSign className="h-4 w-4" />}
                />
                <DetailField
                  label={t('resources.fields.quantity', 'Quantity')}
                  value={data.quantity}
                  icon={<Hash className="h-4 w-4" />}
                />
              </DetailSection>

              {data.tags && data.tags.length > 0 && (
                <DetailSection
                  title={t('resources.details.sections.tags', 'Tags')}
                >
                  <div className="col-span-2 flex flex-wrap gap-2">
                    {data.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </DetailSection>
              )}

              {data.description && (
                <DetailSection
                  title={t(
                    'resources.details.sections.description',
                    'Description'
                  )}
                >
                  <div className="col-span-2">
                    <p className="text-muted-foreground text-sm">
                      {data.description}
                    </p>
                  </div>
                </DetailSection>
              )}
            </div>
          ),
        },
        {
          id: 'activity',
          label: t('resources.details.tabs.activity', 'Activity'),
          badge: 3,
          content: (
            <DetailSection
              title={t(
                'resources.details.sections.recentActivity',
                'Recent Activity'
              )}
            >
              <div className="col-span-2">
                <p className="text-muted-foreground text-sm">
                  {t(
                    'resources.details.sections.recentActivityDescription',
                    'Activity log would go here.'
                  )}
                </p>
              </div>
            </DetailSection>
          ),
        },
      ]
    : undefined;

  return (
    <DetailsPage<Resource>
      data={data}
      isLoading={isLoading}
      isError={isError}
      error={fetchError}
      title={data?.name ?? t('navigation.resources')}
      subtitle={data?.description}
      backRoute="/resources"
      backLabel={t('navigation.backToResources', 'Back to Resources')}
      editRoute={data ? `/resources/${data.id}/edit` : undefined}
      onDelete={handleDelete}
      status={
        data
          ? {
              label: data.status,
              variant: statusVariants[data.status],
            }
          : undefined
      }
      tabs={tabs}
    >
      {data && (
        <DetailSection
          title={t(
            'resources.details.sections.resourceDetails',
            'Resource Details'
          )}
        >
          <DetailField
            label={t('resources.fields.name', 'Name')}
            value={data.name}
          />
          <DetailField
            label={t('resources.fields.status', 'Status')}
            value={data.status}
          />
        </DetailSection>
      )}
    </DetailsPage>
  );
}

export default ResourceDetails;
