import * as React from 'react';

import { Field, type FieldProps } from '@/components/ui/field';
import { Input, type InputProps } from '@/components/ui/input';

export type TextFieldProps = InputProps &
  Omit<FieldProps, 'children' | 'label'> & {
    label: React.ReactNode;
  };

/**
 * {@link Field} + {@link Input} with a generated `id` when omitted (accessible label association).
 */
const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  (
    {
      label,
      description,
      error,
      className,
      id: idProp,
      labelAs,
      ...inputProps
    },
    ref
  ) => {
    const autoId = React.useId();
    const id = idProp ?? autoId;

    return (
      <Field
        id={id}
        label={label}
        description={description}
        error={error}
        className={className}
        labelAs={labelAs}
      >
        <Input ref={ref} id={id} {...inputProps} />
      </Field>
    );
  }
);
TextField.displayName = 'TextField';

export { TextField };
