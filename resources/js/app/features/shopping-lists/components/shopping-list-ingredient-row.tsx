import { useShoppingListsContextValue } from '../inertia.adapter';
import { Typography } from '@/app/components/Typography';
import { cn } from '@/app/lib/';
import { capitalize } from '@/app/utils/';
import shoppingLists from '@/routes/shopping-lists';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

type ShoppingListIngredientRowProps = {
  checked: boolean;
  isLoading?: boolean;
  name: string;
  onTogglePayload: () => {
    planned_meal_id: number;
    ingredient_id: string | number;
    shopping_list_id: number;
    is_checked: boolean;
  }[];
  quantity: number;
  unit: string;
};

export default function ShoppingListIngredientRow({
  checked,
  isLoading: externalIsLoading = false,
  name,
  onTogglePayload,
  quantity,
  unit,
}: ShoppingListIngredientRowProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { i18n, t } = useTranslation();
  const { active_workspace_id, can } = useShoppingListsContextValue();
  const formattedQuantity = new Intl.NumberFormat(
    i18n.resolvedLanguage ?? i18n.language,
    { maximumFractionDigits: 2 },
  ).format(quantity);

  const toggleChecked = async () => {
    if (!can.update_shopping_list || isLoading || externalIsLoading) return;

    router.put(
      shoppingLists.update.url(),
      {
        shopping_list_planned_meal_ingredients: onTogglePayload(),
      },
      {
        headers: { 'X-Workspace-Id': String(active_workspace_id) },
        preserveScroll: true,
        only: ['shopping_list_data', 'active_workspace_id', 'flash', 'can'],
        onFinish: () => setIsLoading(false),
        onError: () => setIsLoading(false),
      },
    );

    setIsLoading(true);
  };

  return (
    <Typography
      as="label"
      variant="label"
      tone={checked ? 'muted' : 'default'}
      className={cn(
        'flex min-h-10 items-center gap-3 rounded-sm px-0.5 py-2 transition-colors select-none hover:bg-secondary/5',
        can.update_shopping_list && 'cursor-pointer',
        (isLoading || externalIsLoading) && 'opacity-50',
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={toggleChecked}
        disabled={!can.update_shopping_list || isLoading || externalIsLoading}
        className={cn(
          'checkbox size-5 shrink-0 rounded-full border-base-300 checkbox-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:opacity-60',
          can.update_shopping_list && 'hover:checkbox-secondary',
          checked && 'checkbox-secondary',
        )}
      />

      <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
        <Typography
          as="span"
          variant="body-sm"
          title={capitalize(name)}
          weight="medium"
          className={cn(
            'min-w-0 flex-1 wrap-anywhere transition-colors',
            checked && 'line-through',
          )}
        >
          {capitalize(name)}
        </Typography>
        <Typography
          as="span"
          variant="body-sm"
          tone={checked ? 'muted' : 'default'}
          className={cn('shrink-0 whitespace-nowrap tabular-nums')}
        >
          {formattedQuantity}{' '}
          {t(`ingredientUnits.${unit}`, { defaultValue: unit })}
        </Typography>
      </span>
    </Typography>
  );
}
