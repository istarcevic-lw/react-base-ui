import { createFileRoute } from '@tanstack/react-router';
import { ResourcesList } from '@/features/resources';

export const Route = createFileRoute('/_dashboard/resources/')({
  component: ResourcesList,
});
