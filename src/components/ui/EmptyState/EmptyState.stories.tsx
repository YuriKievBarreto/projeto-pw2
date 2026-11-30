import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../Button/Button';
import { EmptyState } from './EmptyState';

const meta: Meta<typeof EmptyState> = {
  title: 'UI/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],
  args: {
    titulo: 'Nenhum anúncio publicado nesta modalidade',
    descricao: 'Publique um anúncio para oferecer um item à comunidade acadêmica.',
  },
};

export default meta;
type Story = StoryObj<typeof EmptyState>;

export const SemAcao: Story = {};

export const SemAnuncios: Story = {
  args: { acao: <a href="/anuncios/novo">Publicar anúncio</a> },
};

export const SemResultadosParaFiltros: Story = {
  args: {
    titulo: 'Nenhum anúncio encontrado para os filtros aplicados',
    descricao: 'Limpe os filtros para ver outros anúncios.',
    acao: <Button variant="secondary">Limpar filtros</Button>,
  },
};
