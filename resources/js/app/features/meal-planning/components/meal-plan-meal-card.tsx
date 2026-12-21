import {
  useMealPlanActions,
  mealMutationProps,
} from '../hooks/use-meal-plan-actions';
import { usePlannedMealsContextValue } from '../inertia.adapter';
import { Typography } from '@/app/components/Typography';
import { Dialog, DialogContent, DialogTitle } from '@/app/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';
import { plannedMealUpdateRequestSchema } from '@/app/data/requests/planned-meal/schemas/planned-meal-update.request.schema';
import mealPlanning from '@/routes/meal-planning';
import { PlannedMeal, SharedData } from '@/types';
import { RecipeResourceData } from '@/types/generated';
import { router } from '@inertiajs/react';
import { Ellipsis, EyeIcon, Trash2Icon } from 'lucide-react';
import { DateTime } from 'luxon';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function MealPlanMealCard({
  plannedMeal,
  onSelectRecipe,
}: {
  plannedMeal: PlannedMeal;
  onSelectRecipe: (recipe: RecipeResourceData) => void;
}) {
  const { t } = useTranslation();
  const { plannedMealImages, mealTimes } = usePlannedMealsContextValue();

  const { recipe } = plannedMeal;
  const imageUrl = plannedMealImages[recipe.id] ?? null;
  const mealTime = mealTimes.find(({ id }) => id === plannedMeal.meal_time_id);
  const mealTimeLabel = mealTime
    ? t(`mealPlanning.dialog.filters.${mealTime.slug}`, mealTime.name)
    : '';
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div
      className="group flex w-full cursor-pointer gap-3.25 overflow-hidden rounded-[14px] border border-base-300/50 bg-base-100 px-1.5 py-1.75 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-200 focus-within:border-base-300 focus-within:shadow-sm hover:border-base-300 hover:shadow-sm hover:[&_.meal-card-actions-btn]:opacity-100"
      onClick={() => onSelectRecipe(recipe)}
    >
      <div className="relative h-24 w-30 shrink-0 overflow-hidden rounded-[12px] bg-base-200/70">
        {imageUrl ? (
          <>
            {!imageLoaded && (
              <div className="absolute inset-0 animate-pulse bg-base-200" />
            )}
            <img
              src={imageUrl}
              alt={recipe.name}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageLoaded(true)}
              className={`h-full w-full object-cover transition-opacity duration-300 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              loading="lazy"
              decoding="async"
            />
          </>
        ) : (
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.45),rgba(255,255,255,0.12))]" />
        )}
      </div>

      <div className="grid min-w-0 content-start items-center pt-0.75 pr-1.5">
        {mealTimeLabel && (
          <Typography
            as="p"
            variant="overline"
            tone="secondary"
            className="col-end-1"
          >
            {mealTimeLabel}
          </Typography>
        )}
        <div className="col-start-2">
          <MealPlanMealCardButtonMenu
            plannedMeal={plannedMeal}
            onSelectRecipe={onSelectRecipe}
          />
        </div>
        <Typography
          as="p"
          variant="body"
          className="col-end-1 line-clamp-2 break-words"
        >
          {recipe.name}
        </Typography>
      </div>
    </div>
  );
}

export function MealPlanMealCardButtonMenu({
  plannedMeal,
  onSelectRecipe,
}: {
  plannedMeal: PlannedMeal;
  onSelectRecipe: (recipe: RecipeResourceData) => void;
}) {
  const { t } = useTranslation();

  const [isOpen, setIsOpen] = useState(false);

  const { unplanMeals } = useMealPlanActions();

  const { recipe } = plannedMeal;

  const handleView = () => {
    onSelectRecipe(recipe);
  };

  const { mealTimes, active_workspace_id, can } = usePlannedMealsContextValue();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  return (
    <>
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <button
            aria-label={t('common.buttons.more', 'More actions')}
            className="btn self-center py-3.5 btn-ghost btn-xs"
            onClick={(event) => event.stopPropagation()}
          >
            <Ellipsis size={18} className="text-base-content/65" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side="bottom"
          align="end"
          sideOffset={4}
          onMouseLeave={() => setIsOpen(false)}
        >
          <DropdownMenuItem
            onClick={(event) => {
              event.stopPropagation();
              handleView();
            }}
          >
            <EyeIcon size={14} />
            {t('common.buttons.view', 'View')}
          </DropdownMenuItem>
          {can.update_planned_meal && (
            <DropdownMenuItem
              onClick={(event) => {
                event.stopPropagation();
                setEditing(true);
              }}
            >
              {t('common.actions.edit', 'Edit')}
            </DropdownMenuItem>
          )}
          {can.delete_planned_meal && (
            <DropdownMenuItem
              variant="destructive"
              onClick={(event) => {
                event.stopPropagation();
                unplanMeals([plannedMeal.id]);
              }}
            >
              <Trash2Icon size={14} />
              {t('common.buttons.delete', 'Delete')}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {can.update_planned_meal && (
        <Dialog open={editing} onOpenChange={setEditing}>
          <DialogContent onClick={(event) => event.stopPropagation()}>
            <DialogTitle>{recipe.name}</DialogTitle>
            <form
              className="grid gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (!can.update_planned_meal || saving) return;
                const fields = new FormData(event.currentTarget);
                const payload = plannedMealUpdateRequestSchema.safeParse({
                  planned_date: String(fields.get('planned_date')),
                  meal_time_id: Number(fields.get('meal_time_id')),
                  ...(plannedMeal.can.update_serving_size
                    ? { serving_size: Number(fields.get('serving_size')) }
                    : {}),
                });
                if (!payload.success) return;
                router.put(
                  mealPlanning.update.url(plannedMeal.id),
                  payload.data,
                  {
                    headers: { 'X-Workspace-Id': String(active_workspace_id) },
                    only: mealMutationProps,
                    preserveScroll: true,
                    onStart: () => setSaving(true),
                    onFinish: () => setSaving(false),
                    onSuccess: (page) => {
                      if (!(page.props as Partial<SharedData>).flash?.error)
                        setEditing(false);
                    },
                  },
                );
              }}
            >
              <label>
                {t('mealPlanning.editDate', 'Date')}
                <input
                  className="input w-full"
                  type="date"
                  name="planned_date"
                  required
                  defaultValue={
                    DateTime.fromISO(plannedMeal.planned_date).toISODate() ?? ''
                  }
                />
              </label>
              <label>
                {t('mealPlanning.editSlot', 'Meal time')}
                <select
                  className="select w-full"
                  name="meal_time_id"
                  defaultValue={plannedMeal.meal_time_id}
                >
                  {mealTimes.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {t('mealPlanning.dialog.filters.' + slot.slug, slot.name)}
                    </option>
                  ))}
                </select>
              </label>
              {plannedMeal.can.update_serving_size && (
                <label>
                  {t('mealPlanning.editServings', 'Servings')}
                  <input
                    className="input w-full"
                    type="number"
                    name="serving_size"
                    required
                    min={1}
                    max={255}
                    defaultValue={plannedMeal.serving_size}
                  />
                </label>
              )}
              <button
                type="submit"
                className="btn btn-secondary"
                disabled={saving}
              >
                {t('common.buttons.save', 'Save')}
              </button>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
