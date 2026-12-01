import type { Meta, StoryObj } from '@storybook/react';
import { Avatar } from './Avatar';

const FOTO_EXEMPLO_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">' +
      '<rect width="128" height="128" fill="#e8f5ec"/>' +
      '<circle cx="64" cy="48" r="24" fill="#1b7a3d"/>' +
      '<path d="M24 114c6-22 22-34 40-34s34 12 40 34" fill="#1b7a3d"/>' +
    '</svg>',
  );

const meta: Meta<typeof Avatar> = {
  title: 'UI/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    nome: 'Maria Oliveira',
    fotoUrl: FOTO_EXEMPLO_SVG,
    tamanho: 'md',
  },
};

export default meta;
type Story = StoryObj<typeof Avatar>;

export const ComFoto: Story = {};

export const SemFotoIniciais: Story = {
  args: {
    nome: '  João   da  Silva ',
    fotoUrl: null,
  },
};

export const NomeUmaPalavraEAcentos: Story = {
  args: {
    nome: '  Ágata  ',
    fotoUrl: null,
  },
};

export const FotoComFalha: Story = {
  args: {
    nome: 'Érico Óliver',
    fotoUrl: 'data:image/jpeg;base64,invalido',
  },
};

export const Tamanhos: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <Avatar nome="Maria Oliveira" fotoUrl={null} tamanho="sm" />
      <Avatar nome="Maria Oliveira" fotoUrl={null} tamanho="md" />
      <Avatar nome="Maria Oliveira" fotoUrl={null} tamanho="lg" />
    </div>
  ),
};
