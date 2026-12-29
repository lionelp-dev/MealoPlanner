import { Typography } from '@/app/components/Typography';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type RecipeFormCardProps = {
  title?: string;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
};

export function RecipeFormCard({
  title,
  icon: Icon,
  children,
  className = '',
}: RecipeFormCardProps) {
  return (
    <section
      className={`flex w-full max-w-full min-w-0 flex-col gap-4 rounded-2xl border border-base-300/30 bg-base-100 p-5 py-6 shadow-xs sm:p-7.25 sm:py-8 ${className}`}
    >
      {title && (
        <Typography
          as="h2"
          variant="body-xl"
          tone="secondary"
          className="-mt-1 flex items-center gap-2 truncate"
        >
          {Icon && <Icon aria-hidden="true" className="size-5 shrink-0" />}
          {title}
        </Typography>
      )}
      {children}
    </section>
  );
}
