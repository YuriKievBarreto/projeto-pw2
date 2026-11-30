import { Button } from '../Button/Button';
import styles from './Pagination.module.css';

export interface PaginationProps {
  paginaAtual: number;
  totalPaginas: number;
  totalItens: number;
  aoMudarPagina: (novaPagina: number) => void;
  desabilitada?: boolean;
}

type ControlePagina = number | 'lacuna-inicial' | 'lacuna-final';

function obterControles(paginaAtual: number, totalPaginas: number): ControlePagina[] {
  if (totalPaginas <= 7) {
    return Array.from({ length: totalPaginas }, (_, indice) => indice + 1);
  }

  const inicio = Math.max(2, Math.min(paginaAtual - 1, totalPaginas - 3));
  const fim = inicio + 2;
  const controles: ControlePagina[] = [1];

  if (inicio > 2) {
    controles.push(inicio === 3 ? 2 : 'lacuna-inicial');
  }
  for (let pagina = inicio; pagina <= fim; pagina += 1) {
    controles.push(pagina);
  }
  if (fim < totalPaginas - 1) {
    controles.push(fim === totalPaginas - 2 ? fim + 1 : 'lacuna-final');
  }
  controles.push(totalPaginas);

  return controles;
}

export function Pagination({
  paginaAtual,
  totalPaginas,
  totalItens,
  aoMudarPagina,
  desabilitada = false,
}: PaginationProps) {
  const quantidade = `${totalItens} ${totalItens === 1 ? 'resultado' : 'resultados'}`;

  return (
    <div className={styles.paginacao}>
      <p className={styles.resumo} role="status">
        {totalPaginas > 0 ? `Página ${paginaAtual} de ${totalPaginas} — ${quantidade}` : quantidade}
      </p>
      {totalPaginas > 0 && (
        <nav aria-label="Paginação dos resultados" className={styles.controles}>
          <Button
            variant="secondary"
            disabled={desabilitada || paginaAtual <= 1}
            onClick={() => aoMudarPagina(paginaAtual - 1)}
          >
            Anterior
          </Button>
          <div className={styles.paginas}>
            {obterControles(paginaAtual, totalPaginas).map((pagina) => {
              if (typeof pagina !== 'number') {
                return <span key={pagina} className={styles.lacuna} aria-hidden="true">…</span>;
              }

              const atual = pagina === paginaAtual;
              return (
                <Button
                  key={pagina}
                  className={styles.pagina}
                  variant={atual ? 'primary' : 'ghost'}
                  disabled={desabilitada}
                  aria-current={atual ? 'page' : undefined}
                  aria-label={`Página ${pagina}`}
                  onClick={atual ? undefined : () => aoMudarPagina(pagina)}
                >
                  {pagina}
                </Button>
              );
            })}
          </div>
          <Button
            variant="secondary"
            disabled={desabilitada || paginaAtual >= totalPaginas}
            onClick={() => aoMudarPagina(paginaAtual + 1)}
          >
            Próxima
          </Button>
        </nav>
      )}
    </div>
  );
}
