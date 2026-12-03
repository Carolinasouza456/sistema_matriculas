import Modal from './Modal';

// pergunta antes de uma ação que não dá para desfazer
export default function Confirmacao({ titulo, children, rotuloConfirmar = 'Confirmar', perigo = false, ocupado = false, aoConfirmar, aoCancelar }) {
  return (
    <Modal
      titulo={titulo}
      aoFechar={aoCancelar}
      rodape={
        <>
          <button type="button" className="botao botao-secundario" onClick={aoCancelar} disabled={ocupado}>
            Cancelar
          </button>
          <button type="button" className={perigo ? 'botao botao-perigo' : 'botao botao-primario'} onClick={aoConfirmar} disabled={ocupado}>
            {ocupado ? 'Aguarde...' : rotuloConfirmar}
          </button>
        </>
      }
    >
      <div className="texto-corrido">{children}</div>
    </Modal>
  );
}
