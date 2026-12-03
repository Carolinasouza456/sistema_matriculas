package br.pucminas.matriculas.model;

// fica embutido dentro do documento da matrícula
public class ItemMatricula {

    private String ofertaId;
    private TipoEscolha tipo;
    private StatusItem status = StatusItem.CONFIRMADA;

    public ItemMatricula() {
    }

    public ItemMatricula(String ofertaId, TipoEscolha tipo) {
        this.ofertaId = ofertaId;
        this.tipo = tipo;
    }

    public void marcarDisciplinaCancelada() {
        status = StatusItem.DISCIPLINA_CANCELADA;
    }

    public String getOfertaId() {
        return ofertaId;
    }

    public TipoEscolha getTipo() {
        return tipo;
    }

    public StatusItem getStatus() {
        return status;
    }
}
