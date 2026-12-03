package br.pucminas.matriculas.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class OfertaDisciplinaTest {

    private OfertaDisciplina comInscritos(int total) {
        OfertaDisciplina oferta = new OfertaDisciplina();
        oferta.setTotalInscritos(total);
        return oferta;
    }

    @Test
    void temVagaAte59Inscritos() {
        assertTrue(comInscritos(59).temVaga());
        assertFalse(comInscritos(60).temVaga());
    }

    @Test
    void comDoisAlunosECancelada() {
        OfertaDisciplina oferta = comInscritos(2);
        oferta.encerrarInscricoes();
        assertEquals(StatusOferta.CANCELADA, oferta.getStatus());
    }

    @Test
    void comTresAlunosFicaAtiva() {
        OfertaDisciplina oferta = comInscritos(3);
        oferta.encerrarInscricoes();
        assertEquals(StatusOferta.ATIVA, oferta.getStatus());
    }
}
