// rótulo + campo + dica, sempre ligados pelo id
export default function Campo({ id, rotulo, dica, children }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      {children}
      {dica && <small className="campo-dica">{dica}</small>}
    </div>
  );
}
