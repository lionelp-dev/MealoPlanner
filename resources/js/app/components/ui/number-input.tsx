import FormFieldLayout from './form-field-layout';
import { useFieldContext } from '@/app/hooks/form-context';
import { cn } from '@/app/lib/';
import type { ReactNode } from 'react';

type NumberInputProps = {
  label?: ReactNode;
} & React.ComponentProps<'input'>;

export default function NumberField({
  label,
  className,
  ...rest
}: NumberInputProps) {
  const field = useFieldContext<number>();

  return (
    <FormFieldLayout label={label} htmlFor={field.name}>
      <input
        type="number"
        id={field.name}
        name={field.name}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(Number(e.target.value))}
        className={cn('input w-full min-w-0', className)}
        {...rest}
      />
    </FormFieldLayout>
  );
}
