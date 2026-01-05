import * as React from 'react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  htmlFor?: string;
  className?: string;
  description?: string;
}

export function FormField({
  label,
  error,
  required,
  children,
  htmlFor,
  className,
  description,
}: FormFieldProps) {
  const errorId = htmlFor ? `${htmlFor}-error` : undefined;
  const descriptionId = htmlFor ? `${htmlFor}-description` : undefined;
  const ariaDescribedBy = [descriptionId, error && errorId]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <fieldset className={cn('space-y-2', className)}>
      <Label htmlFor={htmlFor} className="flex items-center">
        {label}
        {required && (
          <span
            className="text-destructive ml-1"
            aria-label="obrigatório"
            title="Campo obrigatório"
          >
            *
          </span>
        )}
      </Label>

      {/* Clone children to add accessibility attributes */}
      {React.isValidElement(children)
        ? React.cloneElement(children as React.ReactElement<any>, {
            'aria-invalid': !!error,
            'aria-required': required,
            'aria-describedby': ariaDescribedBy,
          })
        : children}

      {description && (
        <p id={descriptionId} className="text-xs font-medium text-slate-500">
          {description}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          className="text-sm font-medium text-destructive"
          role="alert"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}
