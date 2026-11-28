import type { Meta, StoryObj } from '@storybook/react';
import { TextField } from './TextField';

const meta: Meta<typeof TextField> = {
  title: 'UI/TextField',
  component: TextField,
  tags: ['autodocs'],
  args: {
    id: 'email',
    name: 'email',
    label: 'E-mail institucional',
    value: '',
    onChange: () => {},
    placeholder: 'nome@academico.ifpb.edu.br',
    required: true,
  },
};

export default meta;
type Story = StoryObj<typeof TextField>;

export const Default: Story = {};

export const WithError: Story = {
  args: {
    value: 'estudante@gmail.com',
    error: 'Use apenas e-mail institucional do domínio @academico.ifpb.edu.br.',
  },
};

export const Password: Story = {
  args: {
    id: 'senha',
    name: 'senha',
    label: 'Senha',
    type: 'password',
    value: 'senha123',
    placeholder: 'Mínimo de 6 caracteres',
  },
};

export const Disabled: Story = {
  args: {
    value: 'estudante@academico.ifpb.edu.br',
    disabled: true,
  },
};
