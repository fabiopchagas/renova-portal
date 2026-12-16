'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  startTransition,
  useActionState,
  useLayoutEffect,
  type ComponentProps,
  type SyntheticEvent,
} from 'react';
import { useForm, type FieldValues, type Path } from 'react-hook-form';
import type { z } from 'zod';
import { idleState, type FormState } from '@/lib/form-state';

type FormAction = (state: FormState, formData: FormData) => Promise<FormState>;

export function useActionForm<Output, Input extends FieldValues>(
  schema: z.ZodType<Output, Input>,
  action: FormAction,
) {
  const [state, formAction, pending] = useActionState(action, idleState);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitted },
  } = useForm<Input, unknown, Output>({ resolver: zodResolver(schema) });

  useLayoutEffect(() => {
    if (state.status === 'success') reset();
    Object.entries(state.fieldErrors ?? {}).forEach(([name, message], index) =>
      setError(name as Path<Input>, { type: 'server', message }, { shouldFocus: index === 0 }),
    );
  }, [state, reset, setError]);

  const submit = (event: SyntheticEvent<HTMLFormElement>) => {
    const formData = new FormData(event.currentTarget);
    void handleSubmit(() => startTransition(() => formAction(formData)))(event);
  };

  const errorOf = (name: Path<Input>) => {
    const message = errors[name]?.message;
    if (typeof message === 'string') return message;
    return isSubmitted ? undefined : state.fieldErrors?.[name];
  };

  const field = (name: Path<Input>) => ({
    ...register(name),
    defaultValue: state.values?.[name],
    error: errorOf(name),
  });

  const formProps = {
    action: formAction,
    onSubmit: submit,
    noValidate: true,
  } satisfies ComponentProps<'form'>;

  return { state, pending, formProps, field, register };
}
