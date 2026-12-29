import type { DiscoveredRecipe } from '../../../types/recipe-discovery';
import { RecipeDiscoveryBadge } from './recipe-discovery-badge';
import { Typography } from '@/app/components/Typography';
import type { MealTimeResource } from '@/app/data/resources/recipe/types';
import { Clock3, Sparkles, UtensilsCrossed } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

type Props = {
  recipe: DiscoveredRecipe;
  mealTimes: readonly MealTimeResource[];
  children: ReactNode;
};

export function RecipeDiscoveryRecipeCard({
  recipe,
  mealTimes,
  children,
}: Props) {
  const duration = recipe.preparation_time + recipe.cooking_time;

  return (
    <div className="relative max-w-3xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 top-3 bottom-0 rounded-3xl border border-base-300/70 bg-base-100/75 shadow-sm"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2.5 top-1.5 bottom-2 rounded-3xl border border-base-300/70 bg-base-100/85 shadow-sm"
      />
      <article className="relative overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-xl shadow-base-content/10 sm:rounded-3xl">
        <RecipeImage src={recipe.image_data_url} alt={recipe.name} />
        <div className="p-5 sm:p-6">
          <Typography
            as="h2"
            variant="heading"
            weight="bold"
            className="truncate"
            title={recipe.name}
          >
            {recipe.name}
          </Typography>
          <RecipeMetadata duration={duration} mealTimes={mealTimes} />
          <Typography
            as="p"
            variant="body-sm"
            tone="muted"
            className="line-clamp-3 min-h-[4.5rem] sm:mt-4"
          >
            {recipe.description}
          </Typography>
          {children}
        </div>
      </article>
    </div>
  );
}

function RecipeImage({ src, alt }: { src: string | null; alt: string }) {
  const { t } = useTranslation();
  return (
    <div className="relative">
      {src ? (
        <img
          src={src}
          alt={alt}
          className="h-56 w-full object-cover sm:h-72 lg:h-80"
        />
      ) : (
        <div className="flex h-56 items-center justify-center bg-base-200 text-sm text-base-content/50 sm:h-72 lg:h-80">
          {t('recipes.discovery.result.noImage')}
        </div>
      )}
      <Typography
        as="span"
        variant="body-sm"
        weight="semibold"
        tone="secondary"
        className="absolute top-3 left-3 badge h-8 gap-1.5 border-0 bg-base-100 px-3 shadow-sm"
      >
        <Sparkles size={15} /> {t('recipes.discovery.result.ai')}
      </Typography>
    </div>
  );
}

function RecipeMetadata({
  duration,
  mealTimes,
}: {
  duration: number;
  mealTimes: readonly MealTimeResource[];
}) {
  const { t } = useTranslation();
  return (
    <div className="mt-3 flex flex-wrap gap-2 text-sm sm:mt-4">
      <RecipeDiscoveryBadge variant="meta">
        <Clock3 size={15} />
        {t('recipes.discovery.result.duration', { minutes: duration })}
      </RecipeDiscoveryBadge>
      {mealTimes.map((mealTime) => (
        <RecipeDiscoveryBadge variant="meta" key={mealTime.id}>
          <UtensilsCrossed size={15} />
          {mealTime.name}
        </RecipeDiscoveryBadge>
      ))}
      <RecipeDiscoveryBadge variant="meta">
        <Sparkles size={15} /> {t('recipes.discovery.result.ai')}
      </RecipeDiscoveryBadge>
    </div>
  );
}
