export default function Alerta({ tipo = 'erro', titulo, children }) {
  return (
    <div className={`alerta alerta-${tipo}`} role={tipo === 'erro' ? 'alert' : 'status'}>
      <div>
        {titulo && <strong>{titulo}</strong>}
        <div>{children}</div>
      </div>
    </div>
  );
}
