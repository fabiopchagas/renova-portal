'use client';

import { useFormStatus } from 'react-dom';
import { Button, type ButtonProps } from './Button';

export function SubmitButton({ loading = false, ...props }: Omit<ButtonProps, 'type'>) {
  const { pending } = useFormStatus();
  return <Button {...props} type="submit" loading={loading || pending} />;
}
