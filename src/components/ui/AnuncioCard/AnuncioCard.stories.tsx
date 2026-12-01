import type { Meta, StoryObj } from '@storybook/react';
import { AnuncioCard } from './AnuncioCard';
import fotoMouse from './mouse-sem-fio.jpg';

const meta: Meta<typeof AnuncioCard> = {
  title: 'UI/AnuncioCard',
  component: AnuncioCard,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    titulo: 'Mouse sem fio',
    capaUrl: fotoMouse,
    categoriaNome: 'Eletrônicos',
    estadoConservacaoRotulo: 'Usado',
    anuncianteNome: 'Estudante de Exemplo',
    dataPublicacaoFormatada: '08/09/2026',
    precoFormatado: 'R$ 45,00',
  },
};

export default meta;
type Story = StoryObj<typeof AnuncioCard>;

export const Venda: Story = {};

export const DoacaoSemFoto: Story = {
  args: {
    titulo: 'Apostila de matemática',
    capaUrl: null,
    categoriaNome: 'Livros e apostilas',
    estadoConservacaoRotulo: 'Seminovo',
    estadoConservacaoVariant: 'info',
    precoFormatado: null,
  },
};

export const FotoComFalha: Story = {
  args: { capaUrl: 'data:image/jpeg;base64,invalido' },
};

export const ComEstadoPausado: Story = {
  args: {
    estadoAnuncioRotulo: 'Pausado',
    estadoAnuncioVariant: 'neutral',
  },
};

export const ComEstadoVendido: Story = {
  args: {
    estadoAnuncioRotulo: 'Vendido',
    estadoAnuncioVariant: 'info',
  },
};
