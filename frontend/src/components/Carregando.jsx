export default function Carregando({ linhas = 4 }) {
  return (
    <div className="esqueleto" aria-busy="true">
      <span className="somente-leitor">Carregando...</span>
      {Array.from({ length: linhas }, (_, i) => (
        <div key={i} className="esqueleto-linha" style={{ width: `${100 - i * 9}%` }} />
      ))}
    </div>
  );
}
