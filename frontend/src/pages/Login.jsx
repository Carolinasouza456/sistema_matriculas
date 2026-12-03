import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAutenticacao } from '../contexts/AutenticacaoContexto';
import { caminhoInicial } from '../utils/menus';
import Alerta from '../components/Alerta';
import Campo from '../components/Campo';
import './Login.css';

// contas criadas pelos dados de demonstração do back-end (senha 123456)
const CONTAS_DEMO = [
  { login: 'secretaria', rotulo: 'Secretaria' },
  { login: 'helena', rotulo: 'Professora Helena' },
  { login: 'marina', rotulo: 'Aluna Marina' },
];

export default function Login() {
  const { usuario, entrar } = useAutenticacao();
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={caminhoInicial(usuario.perfil)} replace />;

  async function enviar(evento) {
    evento.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      await entrar(login.trim(), senha);
    } catch (e) {
      setErro(e.message);
      setEnviando(false);
    }
  }

  function preencher(conta) {
    setLogin(conta);
    setSenha('123456');
    setErro('');
  }

  return (
    <div className="login">
      <section className="login-marca" aria-label="Sobre o sistema">
        <div className="login-caderno">
          <p className="login-selo">PUC Minas · DIAW</p>
          <h1>Matrículas</h1>
          <p className="login-lema">Escolha suas disciplinas do semestre sem fila e sem planilha.</p>
          <ul className="login-regras">
            <li>
              <strong>4</strong>
              <span>disciplinas obrigatórias (1ª opção)</span>
            </li>
            <li>
              <strong>2</strong>
              <span>optativas (alternativas)</span>
            </li>
            <li>
              <strong>3</strong>
              <span>alunos para a turma abrir</span>
            </li>
            <li>
              <strong>60</strong>
              <span>vagas por disciplina</span>
            </li>
          </ul>
        </div>
      </section>

      <main className="login-painel">
        <form className="login-formulario formulario" onSubmit={enviar}>
          <div>
            <h2>Entrar</h2>
            <p className="login-ajuda">Use o login e a senha fornecidos pela secretaria.</p>
          </div>

          {erro && <Alerta tipo="erro">{erro}</Alerta>}

          <Campo id="login" rotulo="Login">
            <input id="login" type="text" autoComplete="username" autoCapitalize="none" required value={login} onChange={(e) => setLogin(e.target.value)} />
          </Campo>
          <Campo id="senha" rotulo="Senha">
            <input id="senha" type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
          </Campo>

          <button type="submit" className="botao botao-primario login-enviar" disabled={enviando}>
            {enviando ? 'Entrando...' : 'Entrar'}
          </button>

          <div className="login-demo">
            <p>Contas de demonstração (senha 123456):</p>
            <div className="chips">
              {CONTAS_DEMO.map((conta) => (
                <button key={conta.login} type="button" className="botao botao-secundario botao-pequeno" onClick={() => preencher(conta.login)}>
                  {conta.rotulo}
                </button>
              ))}
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
