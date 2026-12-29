import FieldInfo from './form-field-info';
import { Typography } from '@/app/components/Typography';
import { cn } from '@/app/lib/';
import type { ReactNode } from 'react';

interface FormFieldLayoutProps {
  label?: ReactNode;
  htmlFor?: string;
  className?: string;
  children: ReactNode;
}

export default function FormFieldLayout({
  label,
  htmlFor,
  className,
  children,
}: FormFieldLayoutProps) {
  return (
    <div className={cn('flex min-w-0 flex-1 flex-col gap-2', className)}>
      <div className="flex min-w-0 flex-col gap-1">
        {label && (
          <Typography
            as="label"
            variant="label"
            htmlFor={htmlFor}
            className="min-w-0 text-left"
          >
            {label}
          </Typography>
        )}
        {children}
      </div>
      <FieldInfo />
    </div>
  );
}
