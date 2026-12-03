import { useEffect, useRef } from 'react';

const FOCAVEIS = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// janela por cima da tela: Esc fecha, Tab fica dentro dela e o foco volta para quem abriu
export default function Modal({ titulo, aoFechar, children, rodape, largo = false }) {
  const caixa = useRef(null);
  const fechar = useRef(aoFechar);
  fechar.current = aoFechar;

  useEffect(() => {
    const anterior = document.activeElement;
    const primeiro = caixa.current.querySelector('input, select, textarea, button:not([data-fechar])');
    (primeiro || caixa.current).focus();
    document.body.style.overflow = 'hidden';

    function aoTeclar(evento) {
      if (evento.key === 'Escape') {
        fechar.current();
        return;
      }
      if (evento.key !== 'Tab') return;
      const itens = [...caixa.current.querySelectorAll(FOCAVEIS)];
      if (itens.length === 0) return;
      const primeiroItem = itens[0];
      const ultimoItem = itens[itens.length - 1];
      if (evento.shiftKey && document.activeElement === primeiroItem) {
        evento.preventDefault();
        ultimoItem.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimoItem) {
        evento.preventDefault();
        primeiroItem.focus();
      }
    }

    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      document.body.style.overflow = '';
      if (anterior && anterior.focus) anterior.focus();
    };
  }, []);

  return (
    <div
      className="modal-fundo"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) aoFechar();
      }}
    >
      <div
        className={largo ? 'modal modal-largo' : 'modal'}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        tabIndex={-1}
        ref={caixa}
      >
        <header className="modal-cabecalho">
          <h2 id="modal-titulo">{titulo}</h2>
          <button type="button" className="botao-icone" aria-label="Fechar janela" data-fechar onClick={aoFechar}>
            ×
          </button>
        </header>
        <div className="modal-corpo">{children}</div>
        {rodape && <footer className="modal-rodape">{rodape}</footer>}
      </div>
    </div>
  );
}
