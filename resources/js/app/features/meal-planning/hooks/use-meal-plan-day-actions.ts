import { usePlannedMealsContextValue } from '../inertia.adapter';
import { useMealPlanClipboardStore } from '../stores/meal-plan-clipboard';
import { useMealPlanActions } from './use-meal-plan-actions';
import { DayPlannedMeals } from '@/types';
import { DateTime } from 'luxon';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const useMealPlanDayActions = (dayPlannedMeals: DayPlannedMeals) => {
  const { i18n } = useTranslation();

  const date = dayPlannedMeals.date.setLocale(i18n.language);

  const today = DateTime.now();

  const isCurrentDay = useMemo(
    () => dayPlannedMeals.date.hasSame(today, 'day'),
    [dayPlannedMeals.date, today],
  );

  const hasPlannedMeals = useMemo(
    () =>
      (dayPlannedMeals.plannedMealsSlots &&
        dayPlannedMeals.plannedMealsSlots.length > 0) ||
      false,
    [dayPlannedMeals.plannedMealsSlots],
  );

  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = useCallback(() => setIsOpen(false), []);
  const toggleMenu = useCallback(() => setIsOpen((prev) => !prev), []);

  const { copiedDayPlannedMeals, setCopiedDayPlannedMeals } =
    useMealPlanClipboardStore();

  const { active_workspace_id, can } = usePlannedMealsContextValue();
  const { copyMeals, unplanMeals } = useMealPlanActions();

  const handleCopy = () => {
    if (!can.copy_planned_meal) return;
    setCopiedDayPlannedMeals({
      workspaceId: active_workspace_id,
      ids: dayPlannedMeals.plannedMealsSlots.flatMap((slot) =>
        slot.plannedMeals.map((meal) => meal.id),
      ),
    });
    closeMenu();
  };

  const handlePaste = () => {
    const date = dayPlannedMeals.date.toISODate();

    if (!copiedDayPlannedMeals || !date) return;

    if (
      !can.copy_planned_meal ||
      copiedDayPlannedMeals.workspaceId !== active_workspace_id
    )
      return;
    copyMeals(copiedDayPlannedMeals.ids, date, () =>
      setCopiedDayPlannedMeals(null),
    );
    closeMenu();
  };

  const handleDeleteAll = () => {
    unplanMeals(
      dayPlannedMeals.plannedMealsSlots.flatMap((mealSlot) =>
        mealSlot.plannedMeals.map((plannedMeal) => plannedMeal.id),
      ),
    );
    closeMenu();
  };

  return {
    isOpen,
    setIsOpen,
    closeMenu,
    toggleMenu,
    date,
    isCurrentDay,
    hasPlannedMeals,
    copiedDayPlannedMeals,
    handleCopy,
    handlePaste,
    handleDeleteAll,
  };
};
