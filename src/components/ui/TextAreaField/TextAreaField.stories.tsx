import type { Meta, StoryObj } from '@storybook/react';
import { TextAreaField } from './TextAreaField';

const meta: Meta<typeof TextAreaField> = {
  title: 'UI/TextAreaField',
  component: TextAreaField,
  tags: ['autodocs'],
  args: {
    id: 'descricao',
    name: 'descricao',
    label: 'Descrição do item',
    value: '',
    onChange: () => {},
    placeholder: 'Descreva o estado do item, acessórios inclusos e detalhes importantes.',
    required: true,
    maxLength: 2000,
    showCharCount: true,
  },
};

export default meta;
type Story = StoryObj<typeof TextAreaField>;

export const Default: Story = {};

export const NearLimit: Story = {
  args: {
    value: 'A'.repeat(1920),
    helperText: 'Capriche nos detalhes para facilitar a negociação no campus.',
  },
};

export const WithError: Story = {
  args: {
    value: '',
    error: 'Informe a descrição do item.',
  },
};

export const Disabled: Story = {
  args: {
    value: 'Livro de Estrutura de Dados em ótimo estado, sem rasuras.',
    disabled: true,
  },
};
