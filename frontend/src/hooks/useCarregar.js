import { useEffect, useRef, useState } from 'react';

// busca dados quando a tela abre; recarregar() busca de novo sem piscar o esqueleto
export function useCarregar(buscar, dependencias = []) {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [contador, setContador] = useState(0);
  const jaCarregou = useRef(false);

  useEffect(() => {
    let cancelado = false;
    if (!jaCarregou.current) setCarregando(true);
    setErro('');
    buscar()
      .then((resultado) => {
        if (cancelado) return;
        setDados(resultado);
        jaCarregou.current = true;
      })
      .catch((e) => {
        if (!cancelado) setErro(e.message);
      })
      .finally(() => {
        if (!cancelado) setCarregando(false);
      });
    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contador, ...dependencias]);

  return { dados, setDados, carregando, erro, recarregar: () => setContador((c) => c + 1) };
}
