import { Navigate } from 'react-router-dom';
import { useAutenticacao } from '../contexts/AutenticacaoContexto';
import { caminhoInicial } from '../utils/menus';
import Layout from './Layout';

// só deixa entrar quem está logado com o perfil certo
export default function RotaProtegida({ perfil }) {
  const { usuario } = useAutenticacao();
  if (!usuario) return <Navigate to="/login" replace />;
  if (usuario.perfil !== perfil) return <Navigate to={caminhoInicial(usuario.perfil)} replace />;
  return <Layout />;
}
