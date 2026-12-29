import { Typography } from '@/app/components/Typography';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function RecipeDiscoveryPausedBanner({
  onResume,
}: {
  onResume: () => void;
}) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onResume}
      className="flex w-full items-center justify-between gap-4 border-b border-base-200 bg-base-secondary-100 px-6 py-5 text-left transition hover:bg-base-secondary-200"
    >
      <span className="flex items-start gap-3">
        <Sparkles size={20} className="mt-0.5 shrink-0 text-secondary" />
        <span>
          <Typography
            as="span"
            variant="body-sm"
            tone="inherit"
            weight="semibold"
            className="block"
          >
            {t('recipes.discovery.paused.title')}
          </Typography>
          <Typography
            as="span"
            variant="body-sm"
            tone="inherit"
            className="mt-0.5 block"
          >
            {t('recipes.discovery.paused.description')}
          </Typography>
        </span>
      </span>
      <Typography
        as="span"
        variant="body-sm"
        tone="inherit"
        weight="semibold"
        className="shrink-0 underline"
      >
        {t('recipes.discovery.actions.resume')}
      </Typography>
    </button>
  );
}
