import Alerta from './Alerta';
import Modal from './Modal';

// janela de formulário: o botão Salvar fica no rodapé e envia o <form> pelo id
export default function ModalFormulario({ titulo, idFormulario, erro, salvando, aoFechar, rotuloSalvar = 'Salvar', largo = false, children }) {
  return (
    <Modal
      titulo={titulo}
      aoFechar={aoFechar}
      largo={largo}
      rodape={
        <>
          <button type="button" className="botao botao-secundario" onClick={aoFechar} disabled={salvando}>
            Cancelar
          </button>
          <button type="submit" form={idFormulario} className="botao botao-primario" disabled={salvando}>
            {salvando ? 'Salvando...' : rotuloSalvar}
          </button>
        </>
      }
    >
      <div className="formulario">
        {erro && <Alerta tipo="erro">{erro}</Alerta>}
        {children}
      </div>
    </Modal>
  );
}
