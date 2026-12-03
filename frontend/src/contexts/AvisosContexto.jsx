import { createContext, useCallback, useContext, useState } from 'react';

const AvisosContexto = createContext(null);

let proximoId = 1;

// mensagens rápidas no canto da tela (sucesso, erro, aviso)
export function AvisosProvider({ children }) {
  const [avisos, setAvisos] = useState([]);

  const remover = useCallback((id) => {
    setAvisos((lista) => lista.filter((aviso) => aviso.id !== id));
  }, []);

  const avisar = useCallback(
    (mensagem, tipo = 'ok') => {
      const id = proximoId++;
      // no máximo 3 avisos na tela, os mais antigos saem primeiro
      setAvisos((lista) => [...lista, { id, mensagem, tipo }].slice(-3));
      setTimeout(() => remover(id), tipo === 'erro' ? 7000 : 4500);
    },
    [remover],
  );

  return (
    <AvisosContexto.Provider value={{ avisar }}>
      {children}
      <div className="avisos" aria-live="polite" aria-atomic="false">
        {avisos.map((aviso) => (
          <div key={aviso.id} className={`aviso aviso-${aviso.tipo}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>
            <span>{aviso.mensagem}</span>
            <button type="button" className="botao-icone" aria-label="Dispensar aviso" onClick={() => remover(aviso.id)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </AvisosContexto.Provider>
  );
}

export function useAvisos() {
  return useContext(AvisosContexto);
}
