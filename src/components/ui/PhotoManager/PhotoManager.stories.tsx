import type { Meta, StoryObj } from '@storybook/react';
import { PhotoManager, type PhotoManagerItem } from './PhotoManager';

function criarSvgMock(cor: string, texto: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240"><rect width="320" height="240" fill="${cor}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#1a241e" font-family="sans-serif" font-size="20" font-weight="bold">${texto}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const FOTO_MOCK_1: PhotoManagerItem = {
  chaveLocal: 'existente-1',
  urlPreview: criarSvgMock('#d1fae5', 'Foto 1'),
  capa: true,
  origem: 'existente',
  nomeArquivo: 'frente.jpg',
};

const FOTO_MOCK_2: PhotoManagerItem = {
  chaveLocal: 'nova-2',
  urlPreview: criarSvgMock('#dbeafe', 'Foto 2'),
  capa: false,
  origem: 'nova',
  nomeArquivo: 'detalhe-lateral.png',
};

const FOTO_MOCK_3: PhotoManagerItem = {
  chaveLocal: 'nova-3',
  urlPreview: criarSvgMock('#fef3c7', 'Foto 3'),
  capa: false,
  origem: 'nova',
  nomeArquivo: 'acessorios.webp',
};

const DEZ_FOTOS: PhotoManagerItem[] = Array.from({ length: 10 }, (_, indice) => ({
  chaveLocal: `foto-${indice + 1}`,
  urlPreview: criarSvgMock('#e8f5ec', `Foto ${indice + 1}`),
  capa: indice === 0,
  origem: indice < 3 ? 'existente' : 'nova',
  nomeArquivo: `imagem-${indice + 1}.jpg`,
}));

const meta: Meta<typeof PhotoManager> = {
  title: 'UI/PhotoManager',
  component: PhotoManager,
  tags: ['autodocs'],
  args: {
    id: 'fotos-anuncio',
    label: 'Fotos do item',
    items: [],
    maxPhotos: 10,
    helperText: 'Envie de 1 a 10 imagens (JPEG, PNG ou WebP, até 5 MB cada).',
    onAddFiles: () => {},
    onRemoveItem: () => {},
    onSelectCover: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof PhotoManager>;

export const Empty: Story = {};

export const SingleCover: Story = {
  args: {
    items: [FOTO_MOCK_1],
  },
};

export const MultipleWithExistingAndNew: Story = {
  args: {
    items: [FOTO_MOCK_1, FOTO_MOCK_2, FOTO_MOCK_3],
  },
};

export const MaxLimitReached: Story = {
  args: {
    items: DEZ_FOTOS,
  },
};

export const WithError: Story = {
  args: {
    items: [],
    error: 'Adicione pelo menos 1 foto do item.',
  },
};

export const Disabled: Story = {
  args: {
    items: [FOTO_MOCK_1, FOTO_MOCK_2],
    disabled: true,
  },
};
