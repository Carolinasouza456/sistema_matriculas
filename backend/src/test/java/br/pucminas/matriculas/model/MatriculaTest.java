package br.pucminas.matriculas.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import br.pucminas.matriculas.exception.RegraNegocioException;
import org.junit.jupiter.api.Test;

class MatriculaTest {

    private final Matricula matricula = new Matricula("aluno", "2027/1");

    @Test
    void aceitaQuatroObrigatoriasEDuasOptativas() {
        for (int i = 1; i <= 4; i++) {
            matricula.adicionarItem("obrigatoria" + i, TipoEscolha.OBRIGATORIA);
        }
        matricula.adicionarItem("optativa1", TipoEscolha.OPTATIVA);
        matricula.adicionarItem("optativa2", TipoEscolha.OPTATIVA);

        assertEquals(6, matricula.getItens().size());
    }

    @Test
    void recusaQuintaObrigatoria() {
        for (int i = 1; i <= 4; i++) {
            matricula.adicionarItem("o" + i, TipoEscolha.OBRIGATORIA);
        }
        assertThrows(RegraNegocioException.class, () -> matricula.adicionarItem("o5", TipoEscolha.OBRIGATORIA));
    }

    @Test
    void recusaTerceiraOptativa() {
        matricula.adicionarItem("a", TipoEscolha.OPTATIVA);
        matricula.adicionarItem("b", TipoEscolha.OPTATIVA);
        assertThrows(RegraNegocioException.class, () -> matricula.adicionarItem("c", TipoEscolha.OPTATIVA));
    }

    @Test
    void recusaDisciplinaRepetida() {
        matricula.adicionarItem("a", TipoEscolha.OBRIGATORIA);
        assertThrows(RegraNegocioException.class, () -> matricula.adicionarItem("a", TipoEscolha.OPTATIVA));
    }

    @Test
    void cancelarLiberaOLimite() {
        matricula.adicionarItem("a", TipoEscolha.OPTATIVA);
        matricula.adicionarItem("b", TipoEscolha.OPTATIVA);
        matricula.removerItem("a");
        matricula.adicionarItem("c", TipoEscolha.OPTATIVA);

        assertEquals(2, matricula.contar(TipoEscolha.OPTATIVA));
    }

    @Test
    void disciplinaCanceladaSaiDosItensConfirmados() {
        matricula.adicionarItem("a", TipoEscolha.OBRIGATORIA);
        matricula.marcarDisciplinaCancelada("a");

        assertEquals(0, matricula.itensConfirmados().size());
        assertEquals(1, matricula.getItens().size());
    }
}
