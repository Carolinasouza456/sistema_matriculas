export default function EstadoVazio({ titulo, children }) {
  return (
    <div className="vazio">
      <p className="vazio-titulo">{titulo}</p>
      {children && <div className="vazio-texto">{children}</div>}
    </div>
  );
}
