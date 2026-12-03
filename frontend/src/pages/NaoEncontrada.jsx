import { Link } from 'react-router-dom';
import { useAutenticacao } from '../contexts/AutenticacaoContexto';
import { caminhoInicial } from '../utils/menus';
import './NaoEncontrada.css';

export default function NaoEncontrada() {
  const { usuario } = useAutenticacao();
  const destino = usuario ? caminhoInicial(usuario.perfil) : '/login';

  return (
    <div className="nao-encontrada">
      <p className="nao-encontrada-numero" aria-hidden="true">
        404
      </p>
      <h1>Página não encontrada</h1>
      <p>O endereço que você abriu não existe neste sistema.</p>
      <Link to={destino} className="botao botao-primario">
        {usuario ? 'Voltar para o início' : 'Ir para o login'}
      </Link>
    </div>
  );
}
