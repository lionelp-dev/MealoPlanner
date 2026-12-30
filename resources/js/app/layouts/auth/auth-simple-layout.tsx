import { Typography } from '@/app/components/Typography';
import { LanguageSwitcher } from '@/app/components/language-switcher';
import { home } from '@/routes';
import { Link } from '@inertiajs/react';
import { type PropsWithChildren } from 'react';

interface AuthLayoutProps {
  name?: string;
  title?: string;
  description?: string;
}

export default function AuthSimpleLayout({
  children,
  title,
  description,
}: PropsWithChildren<AuthLayoutProps>) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 md:p-10">
      {/* Language switcher */}
      <div className="absolute top-8 right-10">
        <LanguageSwitcher />
      </div>

      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col items-center gap-4">
            <Link
              href={home()}
              className="flex flex-col items-center gap-2 font-medium"
            >
              <img
                src="/logo.svg"
                alt="Mealo Planner"
                className="mb-1 h-14 w-auto"
              />
              <span className="sr-only">{title}</span>
            </Link>

            <div className="space-y-2 text-center">
              <Typography as="h1" variant="title">
                {title}
              </Typography>
              <Typography
                as="p"
                variant="body-sm"
                tone="muted"
                className="text-center"
              >
                {description}
              </Typography>
            </div>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
