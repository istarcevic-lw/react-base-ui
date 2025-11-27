import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, DollarSign, ShoppingCart, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard, type StatCardProps } from '@/components/shared/StatCard';
import {
  QuickAction,
  type QuickActionProps,
} from '@/components/shared/QuickAction';
import {
  ActivityItem,
  type ActivityItemProps,
} from '@/components/shared/ActivityItem';
import { useAuth } from '@/hooks/useAuth';
import { useFeatureFlag } from '@/hooks/useFeatureFlag';

export interface DashboardPageProps {
  stats?: StatCardProps[];
  isLoadingStats?: boolean;
  quickActions?: QuickActionProps[];
  recentActivity?: ActivityItemProps[];
  isLoadingActivity?: boolean;
  charts?: ReactNode;
  headerActions?: ReactNode;
  additionalSections?: ReactNode;
}

export function DashboardPage({
  stats,
  isLoadingStats,
  quickActions,
  recentActivity,
  isLoadingActivity,
  charts,
  headerActions,
  additionalSections,
}: DashboardPageProps) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const { isEnabled: showNewDashboard } = useFeatureFlag('newDashboard');

  const defaultStats: StatCardProps[] = [
    {
      title: t('stats.totalUsers'),
      value: '2,350',
      icon: <Users className="h-4 w-4" />,
      trend: { value: 12, isPositive: true },
      description: t('stats.growth', 'from last month'),
    },
    {
      title: t('stats.totalRevenue'),
      value: '$45,231',
      icon: <DollarSign className="h-4 w-4" />,
      trend: { value: 8, isPositive: true },
      description: t('stats.growth', 'from last month'),
    },
    {
      title: t('stats.orders'),
      value: '1,234',
      icon: <ShoppingCart className="h-4 w-4" />,
      trend: { value: -3, isPositive: false },
      description: t('stats.growth', 'from last month'),
    },
    {
      title: t('stats.activeUsers'),
      value: '573',
      icon: <Activity className="h-4 w-4" />,
      trend: { value: 21, isPositive: true },
      description: t('stats.growth', 'from last month'),
    },
  ];

  const defaultQuickActions: QuickActionProps[] = [
    {
      title: t('quickActions.createResource'),
      description: t('quickActions.createResourceDescription'),
      href: '/resources/new',
      icon: <ShoppingCart className="h-5 w-5" />,
    },
    {
      title: t('quickActions.viewReports'),
      description: t('quickActions.viewReportsDescription'),
      href: '/reports',
      icon: <Activity className="h-5 w-5" />,
    },
    {
      title: t('quickActions.manageUsers'),
      description: t('quickActions.manageUsersDescription'),
      href: '/users',
      icon: <Users className="h-5 w-5" />,
    },
  ];

  const displayStats = stats || defaultStats;
  const displayActions = quickActions || defaultQuickActions;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('title')}
        description={t('welcome', { name: user?.firstName || 'User' })}
        actions={headerActions}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {displayStats.map((stat, index) => (
          <StatCard key={index} {...stat} isLoading={isLoadingStats} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        <div className="lg:col-span-4">
          {charts ? (
            charts
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>{t('charts.revenue')}</CardTitle>
                <CardDescription>
                  {t('charts.revenueDescription')}
                </CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <div className="flex h-full items-center justify-center rounded-lg border-2 border-dashed">
                  <p className="text-muted-foreground">
                    {t('charts.placeholder')}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4 lg:col-span-3">
          <h3 className="text-lg font-semibold">{t('quickActions.title')}</h3>
          <div className="space-y-3">
            {displayActions.map((action, index) => (
              <QuickAction key={index} {...action} />
            ))}
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{t('recentActivity.title')}</CardTitle>
              <CardDescription>
                {t('recentActivity.description')}
              </CardDescription>
            </div>
            <Button variant="outline" size="sm">
              {t('recentActivity.viewAll')}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoadingActivity ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-start gap-4">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentActivity && recentActivity.length > 0 ? (
            <div className="divide-y">
              {recentActivity.map((activity) => (
                <ActivityItem key={activity.id} {...activity} />
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground py-8 text-center">
              {t('recentActivity.noActivity')}
            </p>
          )}
        </CardContent>
      </Card>

      {showNewDashboard && (
        <Card className="border-info bg-info/5">
          <CardHeader>
            <CardTitle className="text-info">
              {t('experimental.title')}
            </CardTitle>
            <CardDescription>{t('experimental.description')}</CardDescription>
          </CardHeader>
        </Card>
      )}

      {additionalSections}
    </div>
  );
}
