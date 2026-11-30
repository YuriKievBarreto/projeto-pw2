import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Pagination, type PaginationProps } from './Pagination';

function ExemploPaginacao(args: PaginationProps) {
  const [pagina, setPagina] = useState(args.paginaAtual);

  return (
    <Pagination
      {...args}
      paginaAtual={pagina}
      aoMudarPagina={(novaPagina) => {
        setPagina(novaPagina);
        args.aoMudarPagina(novaPagina);
      }}
    />
  );
}

const meta: Meta<typeof Pagination> = {
  title: 'UI/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    paginaAtual: 1,
    totalPaginas: 3,
    totalItens: 28,
    aoMudarPagina: () => {},
  },
  render: (args) => <ExemploPaginacao key={args.paginaAtual} {...args} />,
};

export default meta;
type Story = StoryObj<typeof Pagination>;

export const PrimeiraPagina: Story = {};

export const MuitasPaginas: Story = {
  args: { paginaAtual: 12, totalPaginas: 25, totalItens: 248 },
};

export const UltimaPagina: Story = {
  args: { paginaAtual: 3 },
};

export const Atualizando: Story = {
  args: { paginaAtual: 2, desabilitada: true },
};

export const SemResultados: Story = {
  args: { totalPaginas: 0, totalItens: 0 },
};
