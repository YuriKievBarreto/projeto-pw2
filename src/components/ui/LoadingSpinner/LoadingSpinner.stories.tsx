import type { Meta, StoryObj } from '@storybook/react';
import { LoadingSpinner } from './LoadingSpinner';

const meta: Meta<typeof LoadingSpinner> = {
  title: 'UI/LoadingSpinner',
  component: LoadingSpinner,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof LoadingSpinner>;

export const Inline: Story = {
  args: {
    label: 'Carregando cursos...',
    size: 'md',
    fullscreen: false,
  },
};

export const Fullscreen: Story = {
  args: {
    label: 'Verificando sessão...',
    size: 'lg',
    fullscreen: true,
  },
  parameters: {
    layout: 'fullscreen',
  },
};
