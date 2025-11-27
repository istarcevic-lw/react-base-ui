import { createFileRoute } from '@tanstack/react-router';
import { ResourceDetails } from '@/features/resources';

export const Route = createFileRoute('/_dashboard/resources/$resourceId')({
  component: ResourceDetails,
});
