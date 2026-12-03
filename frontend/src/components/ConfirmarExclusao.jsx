import { useState } from 'react';
import { useAvisos } from '../contexts/AvisosContexto';
import Confirmacao from './Confirmacao';

// confirma, exclui e avisa; se a api recusar (409), mostra a mensagem dela
export default function ConfirmarExclusao({ titulo, mensagemSucesso, aoExcluir, aoConcluir, aoFechar, children }) {
  const { avisar } = useAvisos();
  const [ocupado, setOcupado] = useState(false);

  async function excluir() {
    setOcupado(true);
    try {
      await aoExcluir();
      avisar(mensagemSucesso);
      aoConcluir();
    } catch (e) {
      avisar(e.message, 'erro');
    } finally {
      aoFechar();
    }
  }

  return (
    <Confirmacao titulo={titulo} rotuloConfirmar="Excluir" perigo ocupado={ocupado} aoConfirmar={excluir} aoCancelar={aoFechar}>
      {children}
    </Confirmacao>
  );
}
