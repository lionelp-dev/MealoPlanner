import FormFieldLayout from './form-field-layout';
import { useFieldContext } from '@/app/hooks/form-context';
import { cn } from '@/app/lib/';
import type { ReactNode } from 'react';

interface EmailFieldProps {
  label?: ReactNode;
  placeholder?: string;
  className?: string;
}

export default function EmailField({
  label,
  placeholder,
  className,
}: EmailFieldProps) {
  const field = useFieldContext<string>();

  return (
    <FormFieldLayout
      label={label}
      htmlFor={field.name}
      className={cn(className)}
    >
      <input
        type="email"
        id={field.name}
        name={field.name}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        className="input w-full"
        placeholder={placeholder}
      />
    </FormFieldLayout>
  );
}
