import FormFieldLayout from './form-field-layout';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select';
import { Typography } from '@/app/components/Typography';
import { useFieldContext } from '@/app/hooks/form-context';
import { cn } from '@/app/lib/';
import type { ReactNode } from 'react';

interface SelectOption {
  value: string | number;
  label: string;
}

interface SelectFieldProps {
  label?: ReactNode;
  placeholder?: string;
  className?: string;
  options: SelectOption[];
}

export default function SelectField({
  label,
  placeholder,
  className,
  options,
}: SelectFieldProps) {
  const field = useFieldContext<string | number>();
  const selectedValue = String(field.state.value ?? '');
  const selectedOption = options.find(
    (option) => String(option.value) === selectedValue,
  );

  return (
    <FormFieldLayout label={label} htmlFor={field.name}>
      <Select
        value={selectedValue}
        onValueChange={(value) => {
          const option = options.find(
            (option) => String(option.value) === value,
          );
          field.handleChange(option?.value ?? value);
        }}
      >
        <SelectTrigger
          id={field.name}
          onBlur={field.handleBlur}
          className={cn('w-full min-w-0 pr-9 pl-4.5', className)}
        >
          <SelectValue placeholder={placeholder}>
            <Typography
              as="span"
              variant="body-sm"
              className="block min-w-0 flex-1 truncate text-left"
            >
              {selectedOption?.label ?? placeholder}
            </Typography>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={String(option.value)}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormFieldLayout>
  );
}
