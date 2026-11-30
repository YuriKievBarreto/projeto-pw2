import { Navigate, Route, Routes } from 'react-router-dom';
import { StudentShell } from '../components/layout/StudentShell';
import { EmConstrucaoPage } from '../pages/EmConstrucaoPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { AdminLoginPlaceholderPage } from '../pages/admin/AdminLoginPlaceholderPage';
import { AnuncioDetalhePage } from '../pages/anuncios/AnuncioDetalhePage';
import { EditarAnuncioPage } from '../pages/anuncios/EditarAnuncioPage';
import { NovoAnuncioPage } from '../pages/anuncios/NovoAnuncioPage';
import { CadastroPage } from '../pages/auth/CadastroPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { VendasPlaceholderPage } from '../pages/vendas/VendasPlaceholderPage';
import { ProtectedAdminRoute } from './ProtectedAdminRoute';
import { ProtectedStudentRoute } from './ProtectedStudentRoute';
import { PublicOnlyRoute } from './PublicOnlyRoute';

export function AppRouter() {
  return (
    <Routes>
      {/* Rotas públicas exclusivas para visitante (estudante) */}
      <Route element={<PublicOnlyRoute respeitarDestinoAnterior />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/cadastro" element={<CadastroPage />} />
      </Route>

      {/* Rota pública reservada para login administrativo na Etapa 2 */}
      <Route path="/admin/login" element={<AdminLoginPlaceholderPage />} />

      {/* Rotas protegidas de estudante */}
      <Route element={<ProtectedStudentRoute />}>
        <Route element={<StudentShell />}>
          <Route path="/" element={<Navigate to="/vendas" replace />} />
          <Route path="/vendas" element={<VendasPlaceholderPage />} />
          <Route path="/doacoes" element={<EmConstrucaoPage titulo="Doações" />} />
          <Route path="/anuncios/novo" element={<NovoAnuncioPage />} />
          <Route path="/anuncios/:id" element={<AnuncioDetalhePage />} />
          <Route path="/anuncios/:id/editar" element={<EditarAnuncioPage />} />
          <Route path="/perfil" element={<EmConstrucaoPage titulo="Meu perfil" />} />
          <Route path="/perfil/editar" element={<EmConstrucaoPage titulo="Editar perfil" />} />
          <Route
            path="/usuarios/:id"
            element={<EmConstrucaoPage titulo="Perfil do estudante" />}
          />
        </Route>
      </Route>

      {/* Rotas protegidas administrativas (Etapa 2) */}
      <Route element={<ProtectedAdminRoute />}>
        <Route path="/admin" element={<EmConstrucaoPage titulo="Administração" />} />
        <Route path="/admin/*" element={<EmConstrucaoPage titulo="Administração" />} />
      </Route>

      {/* Rota curinga */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
