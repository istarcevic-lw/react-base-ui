import { createFileRoute } from '@tanstack/react-router';
import { DashboardLayout } from '@/layouts';

export const Route = createFileRoute('/_dashboard')({
  component: DashboardLayout,
});
