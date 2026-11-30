import type { Meta, StoryObj } from '@storybook/react';
import { SelectField } from './SelectField';

const meta: Meta<typeof SelectField> = {
  title: 'UI/SelectField',
  component: SelectField,
  tags: ['autodocs'],
  args: {
    id: 'cursoId',
    name: 'cursoId',
    label: 'Curso',
    value: '',
    onChange: () => {},
    required: true,
    placeholder: 'Selecione seu curso',
    options: [
      { value: '1', label: 'Análise e Desenvolvimento de Sistemas' },
      { value: '2', label: 'Engenharia Civil' },
      { value: '3', label: 'Automação Industrial' },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof SelectField>;

export const Default: Story = {};

export const Loading: Story = {
  args: {
    loading: true,
    options: [],
  },
};

export const EmptyOptions: Story = {
  args: {
    loading: false,
    options: [],
  },
};

export const WithError: Story = {
  args: {
    error: 'Selecione o seu curso.',
  },
};

export const WithoutEmptyOption: Story = {
  args: {
    id: 'tamanho',
    name: 'tamanho',
    label: 'Itens por página',
    value: '10',
    required: false,
    includeEmptyOption: false,
    options: [
      { value: '5', label: '5 itens' },
      { value: '10', label: '10 itens' },
      { value: '25', label: '25 itens' },
      { value: '50', label: '50 itens' },
    ],
  },
};
