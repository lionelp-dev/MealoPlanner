import FormFieldLayout from './form-field-layout';
import { useFieldContext } from '@/app/hooks/form-context';
import { cn } from '@/app/lib/';
import type { ReactNode } from 'react';

interface TextAreaFieldProps {
  label?: ReactNode;
  placeholder?: string;
  rows?: number;
  className?: string;
}

export default function TextAreaField({
  label,
  placeholder,
  rows = 6,
  className,
}: TextAreaFieldProps) {
  const field = useFieldContext<string>();
  return (
    <FormFieldLayout label={label} htmlFor={field.name}>
      <textarea
        id={field.name}
        name={field.name}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        rows={rows}
        style={{
          minHeight: `${rows * 1.5 + 1}rem`,
          overflow: 'auto',
          resize: 'vertical',
        }}
        className={cn(
          'textarea block h-auto w-full min-w-0 resize-y overflow-auto',
          className,
          !field.state.meta.isValid && 'textarea-error',
        )}
        placeholder={placeholder}
      />
    </FormFieldLayout>
  );
}
