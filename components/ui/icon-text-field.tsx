import * as React from 'react';

import { Field, type FieldProps } from '@/components/ui/field';
import { IconInput, type IconInputProps } from '@/components/ui/icon-input';

export type IconTextFieldProps = Omit<IconInputProps, 'id'> &
  Omit<FieldProps, 'children' | 'label'> & {
    label: React.ReactNode;
    id?: string;
  };

const IconTextField = React.forwardRef<HTMLInputElement, IconTextFieldProps>(
  (
    {
      label,
      description,
      error,
      className,
      id: idProp,
      labelAs,
      icon,
      ...iconInputProps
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
        <IconInput ref={ref} id={id} icon={icon} {...iconInputProps} />
      </Field>
    );
  }
);
IconTextField.displayName = 'IconTextField';

export { IconTextField };
