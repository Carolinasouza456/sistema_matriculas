import { Navigate, Route, Routes } from 'react-router-dom';
import { useAutenticacao } from './contexts/AutenticacaoContexto';
import { caminhoInicial } from './utils/menus';
import RotaProtegida from './components/RotaProtegida';
import Login from './pages/Login';
import NaoEncontrada from './pages/NaoEncontrada';
import Painel from './pages/secretaria/Painel';
import Periodos from './pages/secretaria/Periodos';
import Curriculos from './pages/secretaria/Curriculos';
import Cursos from './pages/secretaria/Cursos';
import Disciplinas from './pages/secretaria/Disciplinas';
import Professores from './pages/secretaria/Professores';
import Alunos from './pages/secretaria/Alunos';
import Cobrancas from './pages/secretaria/Cobrancas';
import Matricula from './pages/aluno/Matricula';
import Turmas from './pages/professor/Turmas';

// a raiz leva cada perfil para a sua tela inicial
function Inicio() {
  const { usuario } = useAutenticacao();
  return <Navigate to={usuario ? caminhoInicial(usuario.perfil) : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Inicio />} />

      <Route path="/secretaria" element={<RotaProtegida perfil="SECRETARIA" />}>
        <Route index element={<Painel />} />
        <Route path="periodos" element={<Periodos />} />
        <Route path="curriculos" element={<Curriculos />} />
        <Route path="cursos" element={<Cursos />} />
        <Route path="disciplinas" element={<Disciplinas />} />
        <Route path="professores" element={<Professores />} />
        <Route path="alunos" element={<Alunos />} />
        <Route path="cobrancas" element={<Cobrancas />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>

      <Route path="/aluno" element={<RotaProtegida perfil="ALUNO" />}>
        <Route index element={<Matricula />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>

      <Route path="/professor" element={<RotaProtegida perfil="PROFESSOR" />}>
        <Route index element={<Turmas />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>

      <Route path="*" element={<NaoEncontrada />} />
    </Routes>
  );
}
