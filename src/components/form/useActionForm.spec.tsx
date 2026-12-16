import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { errorState, successState, type FormState } from '@/lib/form-state';
import { emailField, textField } from '@/lib/validation';
import { SubmitButton } from '../ui/SubmitButton';
import { TextField } from '../ui/Field';
import { useActionForm } from './useActionForm';

const schema = z.object({ email: emailField(), name: textField({ min: 2 }) });
const action = vi.fn<(state: FormState, formData: FormData) => Promise<FormState>>();

function ExampleForm() {
  const { state, pending, formProps, field } = useActionForm(schema, action);
  return (
    <form {...formProps}>
      <TextField label="E-mail" {...field('email')} />
      <TextField label="Nome" {...field('name')} />
      <SubmitButton loading={pending}>Salvar</SubmitButton>
      <p>{state.message}</p>
    </form>
  );
}

const email = () => screen.getByRole('textbox', { name: 'E-mail' });
const name = () => screen.getByRole('textbox', { name: 'Nome' });
const save = () => screen.getByRole('button', { name: 'Salvar' });

async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>) {
  await user.type(email(), 'ana@example.com');
  await user.type(name(), 'Ana Silva');
  await user.click(save());
}

beforeEach(() => {
  action.mockReset();
});

describe('useActionForm (R34)', () => {
  it('shows the errors without calling the action and focuses the first field', async () => {
    const user = userEvent.setup();
    render(<ExampleForm />);

    await user.type(name(), 'A');
    await user.click(save());

    expect(email()).toHaveAccessibleDescription('Campo obrigatório.');
    expect(name()).toHaveAccessibleDescription('Use pelo menos 2 caracteres.');
    expect(email()).toHaveFocus();
    expect(action).not.toHaveBeenCalled();
  });

  it('clears an error as soon as the value is fixed', async () => {
    const user = userEvent.setup();
    render(<ExampleForm />);
    await user.click(save());

    await user.type(name(), 'Ana Silva');

    expect(name()).not.toHaveAttribute('aria-invalid');
    expect(email()).toHaveAttribute('aria-invalid', 'true');
  });

  it('sends the form to the action once while it is pending', async () => {
    const response = Promise.withResolvers<FormState>();
    action.mockReturnValue(response.promise);
    const user = userEvent.setup();
    render(<ExampleForm />);

    await fillAndSubmit(user);
    await user.click(save());

    expect(save()).toBeDisabled();
    expect(action).toHaveBeenCalledTimes(1);
    expect(Object.fromEntries(action.mock.calls[0][1])).toEqual({
      email: 'ana@example.com',
      name: 'Ana Silva',
    });
    response.resolve(successState('Salvo.'));

    expect(await screen.findByText('Salvo.')).toBeInTheDocument();
  });

  it('shows a server error on its field, keeps the values and clears it on change', async () => {
    action.mockResolvedValue(errorState('Revise.', { fieldErrors: { email: 'Já cadastrado.' } }));
    const user = userEvent.setup();
    render(<ExampleForm />);

    await fillAndSubmit(user);

    expect(await screen.findByText('Já cadastrado.')).toBeInTheDocument();
    expect(email()).toHaveFocus();
    expect(email()).toHaveValue('ana@example.com');
    await user.type(email(), '.br');

    expect(screen.queryByText('Já cadastrado.')).not.toBeInTheDocument();
  });

  it('clears the form after a success', async () => {
    action.mockResolvedValue(successState('Salvo.'));
    const user = userEvent.setup();
    render(<ExampleForm />);

    await fillAndSubmit(user);
    await screen.findByText('Salvo.');

    expect(email()).toHaveValue('');
    await user.click(save());

    expect(email()).toHaveAccessibleDescription('Campo obrigatório.');
    expect(action).toHaveBeenCalledTimes(1);
  });

  it('renders plain inputs on the server, ready for a submit without JavaScript (R22)', () => {
    const html = renderToString(<ExampleForm />);

    expect(html).toContain('name="email"');
    expect(html).toContain('name="name"');
  });
});
