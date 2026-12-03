import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAutenticacao } from '../contexts/AutenticacaoContexto';
import { MENUS, ROTULO_PERFIL } from '../utils/menus';
import { iniciais } from '../utils/formatar';
import Icone from './Icone';

function Marca() {
  return (
    <div className="marca">
      <span className="marca-selo" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 24V9l9 10 9-10v15" />
        </svg>
      </span>
      <span className="marca-nome">
        Matrículas
        <small>Sistema acadêmico</small>
      </span>
    </div>
  );
}

// moldura das telas logadas: menu lateral, barra do topo e o conteúdo da rota
export default function Layout() {
  const { usuario, sair } = useAutenticacao();
  const [menuAberto, setMenuAberto] = useState(false);
  const local = useLocation();

  // fecha o menu no celular depois de escolher uma página
  useEffect(() => {
    setMenuAberto(false);
  }, [local.pathname]);

  // Esc fecha o menu no celular
  useEffect(() => {
    if (!menuAberto) return undefined;
    function aoTeclar(evento) {
      if (evento.key === 'Escape') setMenuAberto(false);
    }
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [menuAberto]);

  const itens = MENUS[usuario.perfil] || [];

  return (
    // o clique na área escura (o ::after do menu aberto) cai neste div e fecha o menu
    <div
      className={menuAberto ? 'aplicacao menu-aberto' : 'aplicacao'}
      onClick={(evento) => {
        if (menuAberto && evento.target === evento.currentTarget) setMenuAberto(false);
      }}
    >
      <aside className="lateral" id="menu-principal">
        <Marca />
        <nav className="menu" aria-label="Menu principal">
          {itens.map((item) => (
            <NavLink key={item.caminho} to={item.caminho} end={item.exato} className={({ isActive }) => (isActive ? 'ativo' : '')}>
              <Icone nome={item.icone} />
              {item.rotulo}
            </NavLink>
          ))}
        </nav>
        <p className="lateral-rodape">Matrícula com 4 obrigatórias e 2 optativas. Turma abre com 3 alunos.</p>
      </aside>

      <header className="topo">
        <div className="topo-esquerda">
          <button
            type="button"
            className="botao botao-secundario botao-menu"
            aria-expanded={menuAberto}
            aria-controls="menu-principal"
            onClick={() => setMenuAberto(!menuAberto)}
          >
            <Icone nome="menu" />
            Menu
          </button>
          <span className="topo-marca">Matrículas</span>
        </div>
        <div className="topo-direita">
          <div className="usuario">
            <span className="usuario-avatar" aria-hidden="true">
              {iniciais(usuario.nome)}
            </span>
            <span className="usuario-dados">
              <strong>{usuario.nome}</strong>
              <small>{ROTULO_PERFIL[usuario.perfil]}</small>
            </span>
          </div>
          <button type="button" className="botao botao-secundario" onClick={sair}>
            <Icone nome="sair" tamanho={18} />
            Sair
          </button>
        </div>
      </header>

      <main className="conteudo">
        <Outlet />
      </main>
    </div>
  );
}
