import type { Meta, StoryObj } from '@storybook/react';
import { PhotoGallery, type PhotoGalleryItem } from './PhotoGallery';

function criarSvgMock(cor: string, texto: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480"><rect width="640" height="480" fill="${cor}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#1a241e" font-family="sans-serif" font-size="28" font-weight="bold">${texto}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const FOTO_UNICA: PhotoGalleryItem[] = [
  {
    id: 1,
    url: criarSvgMock('#d1fae5', 'Foto principal'),
    capa: true,
  },
];

const VARIAS_FOTOS: PhotoGalleryItem[] = [
  {
    id: 10,
    url: criarSvgMock('#dbeafe', 'Detalhe lateral'),
    capa: false,
  },
  {
    id: 11,
    url: criarSvgMock('#d1fae5', 'Foto de capa'),
    capa: true,
  },
  {
    id: 12,
    url: criarSvgMock('#fef3c7', 'Acessórios'),
    capa: false,
  },
];

const meta: Meta<typeof PhotoGallery> = {
  title: 'UI/PhotoGallery',
  component: PhotoGallery,
  tags: ['autodocs'],
  args: {
    tituloAnuncio: 'Fone de ouvido Bluetooth',
    items: VARIAS_FOTOS,
  },
};

export default meta;
type Story = StoryObj<typeof PhotoGallery>;

export const MultipleWithCover: Story = {};

export const SinglePhoto: Story = {
  args: {
    items: FOTO_UNICA,
  },
};

export const BrokenImageFallback: Story = {
  args: {
    items: [
      {
        id: 99,
        url: 'data:image/png;base64,invalido',
        capa: true,
      },
    ],
    onReloadImages: () => {},
  },
};
