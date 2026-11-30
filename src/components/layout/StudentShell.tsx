import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { sair } from '../../store/slices/authSlice';
import { Button } from '../ui/Button/Button';
import styles from './StudentShell.module.css';

export function StudentShell() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const usuario = useAppSelector((state) => state.auth.usuario);

  async function handleSair() {
    await dispatch(sair());
    navigate('/login', { replace: true });
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brandGroup}>
            <Link to="/vendas" className={styles.brand}>
              Marketplace IFPB Cajazeiras
            </Link>
            <nav className={styles.nav} aria-label="Navegação principal">
              <NavLink
                to="/vendas"
                end
                className={({ isActive }) =>
                  isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink
                }
              >
                Vendas
              </NavLink>
              <NavLink
                to="/doacoes"
                end
                className={({ isActive }) =>
                  isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink
                }
              >
                Doações
              </NavLink>
              <NavLink
                to="/anuncios/novo"
                end
                className={({ isActive }) =>
                  isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink
                }
              >
                Novo anúncio
              </NavLink>
              <NavLink
                to="/perfil"
                className={({ isActive }) =>
                  isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink
                }
              >
                Perfil
              </NavLink>
            </nav>
          </div>

          <div className={styles.userActions}>
            {usuario && (
              <span className={styles.userName} title={usuario.email}>
                Olá, {usuario.nome}
              </span>
            )}
            <Button type="button" variant="secondary" onClick={() => void handleSair()}>
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
