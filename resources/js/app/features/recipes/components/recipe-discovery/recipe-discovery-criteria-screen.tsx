import type { RecipeDiscoveryCriteriaProps } from '../../types/recipe-discovery-presentation';
import { RecipeDiscoveryCriteriaForm } from './criteria/recipe-discovery-criteria-form';
import { RecipeDiscoveryLoadingState } from './recipe-discovery-loading-state';
import { RecipeDiscoveryModeHeader } from './recipe-discovery-mode-header';
import { Typography } from '@/app/components/Typography';
import { useTranslation } from 'react-i18next';

export function RecipeDiscoveryCriteriaScreen({
  form,
  isLoading,
}: RecipeDiscoveryCriteriaProps) {
  return (
    <section className="flex h-full min-h-0 flex-col gap-5 overflow-y-auto px-3 py-5 sm:gap-6 sm:p-14">
      <RecipeDiscoveryModeHeader />
      {isLoading ? (
        <RecipeDiscoveryLoadingState />
      ) : (
        <div className="flex flex-col gap-5">
          <CriteriaHeader />
          <RecipeDiscoveryCriteriaForm form={form} />
        </div>
      )}
    </section>
  );
}

function CriteriaHeader() {
  const { t } = useTranslation();
  return (
    <header className="flex flex-col gap-1 pt-3 text-center sm:pt-5 lg:pt-0">
      <Typography as="h1" variant="body-2xl" tone="secondary">
        {t('recipes.discovery.criteria.title')}
      </Typography>
      <Typography as="p" variant="body" tone="secondary">
        {t('recipes.discovery.criteria.description')}
      </Typography>
    </header>
  );
}
