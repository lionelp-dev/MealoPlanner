import FormFieldLayout from './form-field-layout';
import { useFieldContext } from '@/app/hooks/form-context';
import { cn } from '@/app/lib/';
import type { ReactNode } from 'react';

type TextInputProps = {
  label?: ReactNode;
} & React.ComponentProps<'input'>;

export default function TextField({
  label,
  className,
  ...rest
}: TextInputProps) {
  const field = useFieldContext<string>();
  return (
    <FormFieldLayout label={label} htmlFor={field.name}>
      <input
        type="text"
        id={field.name}
        name={field.name}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        className={cn(
          'input w-full min-w-0',
          className,
          !field.state.meta.isValid && 'input-error',
        )}
        {...rest}
      />
    </FormFieldLayout>
  );
}
