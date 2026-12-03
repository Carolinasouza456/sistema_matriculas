export default function CabecalhoPagina({ titulo, descricao, children }) {
  return (
    <div className="cabecalho-pagina">
      <div>
        <h1>{titulo}</h1>
        {descricao && <p className="cabecalho-descricao">{descricao}</p>}
      </div>
      {children && <div className="cabecalho-acoes">{children}</div>}
    </div>
  );
}
