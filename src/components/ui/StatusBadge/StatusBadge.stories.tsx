import type { Meta, StoryObj } from '@storybook/react';
import { StatusBadge } from './StatusBadge';

const meta: Meta<typeof StatusBadge> = {
  title: 'UI/StatusBadge',
  component: StatusBadge,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof StatusBadge>;

export const Ativo: Story = {
  args: {
    label: 'Ativo',
    variant: 'success',
  },
};

export const Pausado: Story = {
  args: {
    label: 'Pausado',
    variant: 'neutral',
  },
};

export const Reservado: Story = {
  args: {
    label: 'Reservado',
    variant: 'warning',
  },
};

export const Vendido: Story = {
  args: {
    label: 'Vendido',
    variant: 'info',
  },
};

export const Concluido: Story = {
  args: {
    label: 'Concluído',
    variant: 'info',
  },
};

export const Modalidades: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
      <StatusBadge label="Venda" variant="success" />
      <StatusBadge label="Doação" variant="info" />
    </div>
  ),
};
