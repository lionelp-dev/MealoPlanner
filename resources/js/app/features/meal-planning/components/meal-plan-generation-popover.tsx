import { mealMutationProps } from '../hooks/use-meal-plan-actions';
import { useMealPlanGeneration } from '../hooks/use-meal-plan-generation';
import { usePlannedMealsContextValue } from '../inertia.adapter';
import { Typography } from '@/app/components/Typography';
import { MealTimeResource } from '@/app/data/resources/recipe/types';
import { useAppForm } from '@/app/hooks/form-hook';
import mealPlanning from '@/routes/meal-planning';
import { SharedData } from '@/types';
import { router, usePage } from '@inertiajs/react';
import * as Popover from '@radix-ui/react-popover';
import 'cally';
import clsx, { ClassValue } from 'clsx';
import {
  CalendarRange,
  Check,
  Cookie,
  CookingPot,
  Croissant,
  Minus,
  Plus,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { DateTime, Interval } from 'luxon';
import { ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

const DEFAULT_MEAL_TIME_SLUGS = new Set(['breakfast', 'lunch', 'diner']);
const DEFAULT_MEAL_TIME_DISTRIBUTION = [3, 2, 2];

type MealPlanGenerationForm = {
  range: {
    startDate: DateTime;
    endDate: DateTime;
  };
  serving_size: number;
  meal_times: string[];
};

type Props = {
  className?: ClassValue;
};

export function MealPlanGenerationPopover({ className }: Props) {
  const { t } = useTranslation();

  const { active_workspace_id, can } = usePlannedMealsContextValue();
  const { weekStart, mealTimes } = usePage<{
    weekStart: string;
    mealTimes: MealTimeResource[];
  }>().props;

  const { isGenerating, setIsGenerating, isOpen, setIsOpen } =
    useMealPlanGeneration();

  const [isCalendarRangeIsOpen, setCalendarRangeIsOpen] =
    useState<boolean>(false);

  const defaultValues: MealPlanGenerationForm = {
    range: {
      startDate: DateTime.fromISO(weekStart),
      endDate: DateTime.fromISO(weekStart).endOf('week'),
    },
    serving_size: 1,
    meal_times: mealTimes
      .filter((mealTime) => DEFAULT_MEAL_TIME_SLUGS.has(mealTime.slug))
      .map((mealTime) => mealTime.slug),
  };

  const form = useAppForm({
    defaultValues,
    onSubmit: ({ value }) => {
      if (!can.generate_meal_plan) return;
      router.post(
        mealPlanning.generate.url(),
        {
          startDate: value.range.startDate.toISODate(),
          endDate: value.range.endDate.toISODate(),
          serving_size: value.serving_size,
          meal_times: value.meal_times.map((name) => ({
            name,
            distribution: DEFAULT_MEAL_TIME_DISTRIBUTION,
          })),
        },
        {
          only: mealMutationProps,
          headers: { 'X-Workspace-Id': String(active_workspace_id) },
          onSuccess: (page) => {
            if (!(page.props as Partial<SharedData>).flash?.error)
              setIsOpen(false);
          },
          onStart: () => {
            setIsGenerating(true);
          },
          onFinish: () => {
            setIsGenerating(false);
          },
          onError: () => {
            setIsGenerating(false);
          },
        },
      );
    },
  });

  return (
    <>
      <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
        <Popover.Trigger asChild>
          <button
            className={clsx([
              'btn gap-2 whitespace-nowrap btn-secondary max-md:btn-sm md:pr-4.5',
              className,
            ])}
          >
            {isGenerating ? (
              <span className="loading loading-sm loading-spinner"></span>
            ) : (
              <Sparkles className="h-4.5 w-4.5 max-md:hidden" />
            )}
            <Typography as="span" variant="body-sm" tone="inherit">
              {t('mealPlanning.generatePlan', 'Generate Plan')}
            </Typography>
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            className="z-10 flex w-90 rounded-md border border-base-300 bg-base-100 p-4 text-secondary"
            align="end"
            sideOffset={7}
            onPointerLeave={(event) => {
              if (event.pointerType !== 'mouse') return;
              if (isCalendarRangeIsOpen) return;

              form.reset();
            }}
          >
            <div className="flex w-full flex-col gap-4">
              <Typography as="h4" variant="title" weight="medium">
                {t('mealPlanning.generatePlanTitle', 'Generate your meal plan')}
              </Typography>
              <Typography as="p" variant="body-sm" tone="muted">
                {t(
                  'mealPlanning.generatePlanDescription',
                  'Automatically create a balanced meal plan with your existing recipes.',
                )}
              </Typography>
              <form.AppField
                name="serving_size"
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                children={(field: any) => (
                  <div className="-mt-0.5 flex flex-col gap-2.5">
                    <Typography
                      as="span"
                      variant="body-sm"
                      weight="medium"
                      tone="secondary"
                      className="w-full whitespace-nowrap"
                    >
                      {t(
                        'mealPlanning.dialog.persons',
                        'Pour combien de personnes ?',
                      )}
                    </Typography>
                    <div className="join w-fit shrink-0 items-center gap-2 px-2.5 pb-0.5">
                      <button
                        className="btn join-item rounded-md px-2 btn-outline btn-soft btn-sm btn-secondary"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if ((field.state.value as number) > 1) {
                            field.setValue((field.state.value as number) - 1);
                          }
                        }}
                        children={<Minus className="h-4 w-4" />}
                      />
                      <field.NumberField
                        className="btn join-item w-fit [appearance:textfield] rounded-md px-0 btn-sm [&::-webkit-inner-spin-button]:appearance-none"
                        min={1}
                        max={20}
                      />
                      <button
                        className="btn join-item rounded-md px-2 btn-outline btn-soft btn-sm btn-secondary"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if ((field.state.value as number) < 255) {
                            field.setValue((field.state.value as number) + 1);
                          }
                        }}
                        children={<Plus className="h-4 w-4" />}
                      />
                    </div>
                  </div>
                )}
              />

              <form.AppField name="meal_times" mode="array">
                {(field) => {
                  const selectedMealTimes = field.state.value ?? [];

                  return (
                    <div className="flex flex-col gap-2.5">
                      <Typography
                        as="h3"
                        variant="title"
                        weight="medium"
                        tone="secondary"
                      >
                        {t(
                          'mealPlanning.mealsToInclude',
                          'Quels repas inclure ?',
                        )}
                      </Typography>
                      <div className="grid grid-cols-2 gap-2">
                        {mealTimes.map((mealTime) => {
                          const isSelected = selectedMealTimes.includes(
                            mealTime.slug,
                          );

                          return (
                            <button
                              key={mealTime.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => {
                                field.setValue(
                                  isSelected
                                    ? selectedMealTimes.filter(
                                        (slug) => slug !== mealTime.slug,
                                      )
                                    : [...selectedMealTimes, mealTime.slug],
                                );
                              }}
                              className={clsx(
                                'btn h-8.5 min-h-0 justify-start gap-2 border-base-300 px-2.5 text-sm font-medium shadow-none',
                                isSelected
                                  ? 'border-secondary bg-secondary/10 text-secondary hover:border-secondary hover:bg-secondary/15'
                                  : 'bg-base-100 text-base-content hover:border-secondary/40 hover:bg-secondary/5',
                              )}
                            >
                              <span
                                className={clsx(
                                  'flex size-4 shrink-0 items-center justify-center rounded-sm border',
                                  isSelected
                                    ? 'border-secondary bg-secondary text-secondary-content'
                                    : 'border-base-300 bg-base-100',
                                )}
                                aria-hidden="true"
                              >
                                {isSelected && <Check className="size-3" />}
                              </span>
                              {getMealTimeIcon(mealTime.slug)}
                              <Typography
                                as="span"
                                variant="body-sm"
                                tone="inherit"
                                className="truncate"
                              >
                                {t(
                                  `mealPlanning.dialog.filters.${mealTime.slug}`,
                                  mealTime.name,
                                )}
                              </Typography>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                }}
              </form.AppField>

              <div className="flex flex-col gap-3">
                <Typography
                  as="h3"
                  variant="title"
                  weight="medium"
                  tone="secondary"
                >
                  {t('mealPlanning.planningPeriod', 'Planning period')}
                </Typography>
                <form.Field name="range">
                  {(field) => {
                    const startDate = form.state.values.range.startDate;
                    const endDate = form.state.values.range.endDate;
                    const interval = Math.ceil(
                      Interval.fromDateTimes(startDate, endDate).length('days'),
                    );

                    return (
                      <Popover.Root
                        open={isCalendarRangeIsOpen}
                        onOpenChange={setCalendarRangeIsOpen}
                      >
                        <Popover.Trigger asChild>
                          <div className="flex items-center gap-2 text-base-content">
                            <button className="input-bordered input w-fit justify-between gap-2 pl-4 text-left">
                              {DateTime.isDateTime(startDate) &&
                              DateTime.isDateTime(endDate)
                                ? `${startDate.toLocaleString(DateTime.DATE_MED)} → ${endDate.toLocaleString(DateTime.DATE_MED)}`
                                : 'Pick a date range'}
                              <CalendarRange className="h-5" />
                            </button>
                            <Typography
                              as="span"
                              variant="body-sm"
                              className="whitespace-nowrap"
                            >
                              {'/ '}
                              {interval}
                              {' Jours'}
                            </Typography>
                          </div>
                        </Popover.Trigger>
                        <Popover.Portal>
                          <Popover.Content
                            className="z-20 flex flex-col gap-2 rounded-md border border-base-300 bg-base-100 p-3 shadow-lg"
                            align="end"
                            alignOffset={90}
                            side="bottom"
                            sideOffset={5}
                            onPointerDownOutside={(e) => e.stopPropagation()}
                          >
                            <calendar-range
                              className="cally [&_::part(button_day_today)]:bg-inherit [&_::part(button_day_today)]:text-base-content [&_::part(day):disabled]:bg-secondary/15 [&_::part(day):disabled]:text-base-content/40 [&_::part(day):disabled]:line-through [&_::part(day):hover]:bg-secondary/20 [&_::part(selected)]:bg-secondary [&_::part(selected)]:text-secondary-content [&_::part(selected):hover]:bg-secondary/20"
                              months={1}
                              min={
                                DateTime.fromISO(weekStart).toISODate() ??
                                undefined
                              }
                              max={
                                DateTime.fromISO(weekStart)
                                  .endOf('week')
                                  .toISODate() ?? undefined
                              }
                              value={[
                                field.state.value.startDate.toISODate(),
                                field.state.value.endDate.toISODate(),
                              ].join('/')}
                              onchange={(event) => {
                                const target = event.target as EventTarget & {
                                  value: string;
                                };
                                const rangeValue = target.value;

                                if (rangeValue && rangeValue.includes('/')) {
                                  const [start, end] = rangeValue.split('/');
                                  field.setValue({
                                    startDate: DateTime.fromISO(start),
                                    endDate: DateTime.fromISO(end),
                                  });
                                }
                              }}
                            >
                              <svg
                                aria-label="Previous"
                                className="size-4 fill-current"
                                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                {...({ slot: 'previous' } as any)}
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  fill="currentColor"
                                  d="M15.75 19.5 8.25 12l7.5-7.5"
                                ></path>
                              </svg>
                              <svg
                                aria-label="Next"
                                className="size-4 fill-current"
                                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                {...({ slot: 'next' } as any)}
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  fill="currentColor"
                                  d="m8.25 4.5 7.5 7.5-7.5 7.5"
                                ></path>
                              </svg>
                              <calendar-month></calendar-month>
                            </calendar-range>
                            <button
                              className="btn w-full btn-secondary"
                              onClick={() => setCalendarRangeIsOpen(false)}
                            >
                              Valider
                            </button>
                          </Popover.Content>
                        </Popover.Portal>
                      </Popover.Root>
                    );
                  }}
                </form.Field>
              </div>

              <button
                onClick={() => form.handleSubmit()}
                disabled={
                  isGenerating || form.state.values.meal_times.length === 0
                }
                className="btn w-full border-secondary/20 btn-soft btn-secondary"
              >
                {t('mealPlanning.generateNow', 'Generate my meal plan')}
                {isGenerating && (
                  <span className="loading loading-sm loading-spinner"></span>
                )}
              </button>
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      {isGenerating && (
        <div className="fixed top-0 right-0 bottom-0 left-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/30 text-white backdrop-blur-xs">
          <span className="loading loading-xl loading-spinner"></span>
          <div className="flex flex-col items-center gap-2">
            <Typography as="p" variant="body" weight="medium" tone="inverse">
              {t(
                'mealPlanning.generatingPlan',
                'Génération de votre plan de repas en cours',
              )}
            </Typography>
            <Typography
              as="p"
              variant="body"
              tone="inverse"
              className="opacity-60"
            >
              {t(
                'mealPlanning.estimatedTime',
                'Cela peut prendre quelques instants',
              )}{' '}
              <span className="loading loading-xs loading-dots"></span>
            </Typography>
          </div>
        </div>
      )}
    </>
  );
}

function getMealTimeIcon(mealTimeSlug: string): ReactNode {
  const iconClassName = 'size-4 shrink-0';

  const icons: Record<string, ReactNode> = {
    breakfast: <Croissant className={iconClassName} />,
    lunch: <Utensils className={iconClassName} />,
    diner: <CookingPot className={iconClassName} />,
    snack: <Cookie className={iconClassName} />,
  };

  return icons[mealTimeSlug] ?? null;
}
