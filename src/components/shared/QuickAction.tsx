import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export interface QuickActionProps {
  title: string;
  description: string;
  href: string;
  icon?: ReactNode;
}

export function QuickAction({
  title,
  description,
  href,
  icon,
}: QuickActionProps) {
  return (
    <Link to={href}>
      <Card className="hover:bg-accent transition-colors">
        <CardHeader className="flex flex-row items-center gap-4">
          {icon && (
            <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-lg">
              {icon}
            </div>
          )}
          <div className="flex-1">
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <ArrowRight className="text-muted-foreground h-5 w-5" />
        </CardHeader>
      </Card>
    </Link>
  );
}
