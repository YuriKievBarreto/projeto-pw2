import type { Meta, StoryObj } from '@storybook/react';
import { ProfilePhotoPicker } from './ProfilePhotoPicker';

const FOTO_ATUAL_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">' +
      '<rect width="128" height="128" fill="#e8f5ec"/>' +
      '<circle cx="64" cy="48" r="24" fill="#1b7a3d"/>' +
      '<path d="M24 114c6-22 22-34 40-34s34 12 40 34" fill="#1b7a3d"/>' +
    '</svg>',
  );

const FOTO_PREVIEW_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">' +
      '<rect width="128" height="128" fill="#eff6ff"/>' +
      '<circle cx="64" cy="48" r="24" fill="#1e40af"/>' +
      '<path d="M24 114c6-22 22-34 40-34s34 12 40 34" fill="#1e40af"/>' +
    '</svg>',
  );

const meta: Meta<typeof ProfilePhotoPicker> = {
  title: 'UI/ProfilePhotoPicker',
  component: ProfilePhotoPicker,
  tags: ['autodocs'],
  args: {
    nome: 'Maria Oliveira',
    fotoAtualUrl: null,
    previewUrl: null,
    onSelecionarArquivo: () => {},
    onEnviar: () => {},
    onLimparSelecao: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof ProfilePhotoPicker>;

export const SemFotoInicial: Story = {};

export const ComFotoAtual: Story = {
  args: {
    fotoAtualUrl: FOTO_ATUAL_SVG,
  },
};

export const ComPreVisualizacao: Story = {
  args: {
    fotoAtualUrl: FOTO_ATUAL_SVG,
    previewUrl: FOTO_PREVIEW_SVG,
    nomeArquivo: 'nova-foto-perfil.webp',
  },
};

export const Enviando: Story = {
  args: {
    fotoAtualUrl: FOTO_ATUAL_SVG,
    previewUrl: FOTO_PREVIEW_SVG,
    nomeArquivo: 'nova-foto-perfil.webp',
    enviando: true,
  },
};

export const SucessoAposEnvio: Story = {
  args: {
    fotoAtualUrl: FOTO_PREVIEW_SVG,
    previewUrl: null,
    sucesso: 'Foto de perfil atualizada com sucesso.',
  },
};

export const ErroMantendoPreVisualizacao: Story = {
  args: {
    fotoAtualUrl: FOTO_ATUAL_SVG,
    previewUrl: FOTO_PREVIEW_SVG,
    nomeArquivo: 'arquivo-grande.png',
    erro: 'A imagem enviada ultrapassa o limite máximo de 5 MB. Tente outra foto.',
  },
};
