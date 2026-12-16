import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SelectField, TextField } from './Field';

describe('TextField', () => {
  it('links label, hint and error to the input', () => {
    render(
      <TextField label="E-mail" name="email" hint="Use o e-mail da empresa." error="Inválido." />,
    );
    const input = screen.getByRole('textbox', { name: 'E-mail' });

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Inválido. Use o e-mail da empresa.');
  });

  it('is valid without an error', () => {
    render(<TextField label="Nome" name="name" />);

    expect(screen.getByRole('textbox', { name: 'Nome' })).not.toHaveAttribute('aria-invalid');
  });
});

describe('SelectField', () => {
  it('renders the placeholder as an empty option', () => {
    render(
      <SelectField
        label="Motivo"
        name="reason"
        placeholder="Prefiro não dizer"
        options={[{ value: 'a', label: 'A' }]}
      />,
    );
    const select = screen.getByRole('combobox', { name: 'Motivo' });

    expect(select).toHaveValue('');
    expect(screen.getAllByRole('option')).toHaveLength(2);
  });
});
