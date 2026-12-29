import { Typography } from '@/app/components/Typography';
import { LoaderCircle, Plus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type Props = { isSaving: boolean; onSave: () => void; onSkip: () => void };

export function RecipeDiscoveryRecipeActions({
  isSaving,
  onSave,
  onSkip,
}: Props) {
  const { t } = useTranslation();
  return (
    <div className="mt-5 grid grid-cols-2 gap-3">
      <button
        type="button"
        onClick={onSkip}
        disabled={isSaving}
        className="btn gap-2 rounded-xl btn-outline btn-secondary"
      >
        <X size={18} /> {t('recipes.discovery.actions.skip')}
      </button>
      <button
        type="button"
        onClick={onSave}
        disabled={isSaving}
        className="btn gap-2 rounded-xl btn-secondary"
      >
        {isSaving ? (
          <LoaderCircle className="animate-spin" size={18} />
        ) : (
          <Plus size={18} />
        )}
        <Typography
          as="span"
          variant="body-sm"
          tone="inherit"
          className="sm:hidden"
        >
          {isSaving
            ? t('recipes.discovery.actions.saving')
            : t('recipes.discovery.actions.save')}
        </Typography>
        <Typography
          as="span"
          variant="body-sm"
          tone="inherit"
          className="max-sm:hidden"
        >
          {isSaving
            ? t('recipes.discovery.actions.saving')
            : t('recipes.discovery.actions.saveLong')}
        </Typography>
      </button>
    </div>
  );
}
