import type { Meta, StoryObj } from '@storybook/react';
import { AlertMessage } from './AlertMessage';

const meta: Meta<typeof AlertMessage> = {
  title: 'UI/AlertMessage',
  component: AlertMessage,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof AlertMessage>;

export const Error: Story = {
  args: {
    variant: 'error',
    title: 'Falha na autenticação',
    children: 'E-mail ou senha incorretos.',
  },
};

export const ErrorWithRetry: Story = {
  args: {
    variant: 'error',
    title: 'Erro ao carregar cursos',
    children: 'Não foi possível conectar ao servidor. Verifique se a API está em execução.',
    onRetry: () => {},
  },
};

export const Warning: Story = {
  args: {
    variant: 'warning',
    title: 'Sessão expirada',
    children: 'Sua sessão expirou. Faça login novamente para continuar.',
  },
};

export const Info: Story = {
  args: {
    variant: 'info',
    children: 'Use seu e-mail institucional @academico.ifpb.edu.br para se cadastrar.',
  },
};
