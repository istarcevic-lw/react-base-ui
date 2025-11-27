import { createFileRoute } from '@tanstack/react-router';
import { DashboardPage } from '@/templates/DashboardPage';

export const Route = createFileRoute('/_dashboard/dashboard')({
  component: DashboardPage,
});
