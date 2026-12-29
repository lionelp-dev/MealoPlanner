import { Typography } from '@/app/components/Typography';
import FormFieldLayout from '@/app/components/ui/form-field-layout';
import { useFieldContext } from '@/app/hooks/form-context';
import { cn } from '@/app/lib/';
import type { ReactNode } from 'react';

interface MealTimeOption {
  value: number;
  label: string;
  slug: string;
}

interface MealTimesCheckboxFieldProps {
  options: MealTimeOption[];
  label?: ReactNode;
}

export function MealTimesCheckboxField({
  options,
  label,
}: MealTimesCheckboxFieldProps) {
  const field = useFieldContext<Array<{ id: number; slug: string }>>();
  const selectedMealTimes = field.state.value ?? [];

  const toggleMealTime = (option: MealTimeOption) => {
    const isSelected = selectedMealTimes.some(
      (mealTime) => mealTime.id === option.value,
    );

    if (isSelected) {
      field.handleChange(
        selectedMealTimes.filter((mealTime) => mealTime.id !== option.value),
      );
      return;
    }

    field.handleChange([
      ...selectedMealTimes,
      {
        id: option.value,
        slug: option.slug,
      },
    ]);
  };

  return (
    <FormFieldLayout label={label}>
      <div
        className="grid min-w-0 grid-cols-2 gap-2"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            field.handleBlur();
          }
        }}
      >
        {options.map((option) => {
          const isSelected = selectedMealTimes.some(
            (mealTime) => mealTime.id === option.value,
          );

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => toggleMealTime(option)}
              className={cn(
                'btn min-h-11 min-w-0 border-base-300 px-2 btn-sm',
                !field.state.meta.isValid && 'border-error',
                isSelected
                  ? 'border-secondary bg-secondary text-secondary-content hover:border-secondary hover:bg-secondary'
                  : 'bg-base-100 hover:border-secondary/40 hover:bg-secondary/10',
              )}
            >
              <Typography
                as="span"
                variant="body-sm"
                tone={isSelected ? 'inverse' : 'default'}
                weight="regular"
                className="min-w-0 truncate"
              >
                {option.label}
              </Typography>
            </button>
          );
        })}
      </div>
    </FormFieldLayout>
  );
}
