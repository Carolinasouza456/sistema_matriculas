package br.pucminas.matriculas.model;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class PeriodoMatriculaTest {

    private final LocalDate inicio = LocalDate.of(2026, 12, 1);
    private final LocalDate fim = LocalDate.of(2026, 12, 15);

    private PeriodoMatricula periodo() {
        PeriodoMatricula periodo = new PeriodoMatricula();
        periodo.setDataInicio(inicio);
        periodo.setDataFim(fim);
        return periodo;
    }

    @Test
    void estaAbertoDoInicioAoFim() {
        assertTrue(periodo().estaAberto(inicio));
        assertTrue(periodo().estaAberto(fim));
        assertFalse(periodo().estaAberto(inicio.minusDays(1)));
        assertFalse(periodo().estaAberto(fim.plusDays(1)));
    }

    @Test
    void encerradoNaoAbreMais() {
        PeriodoMatricula periodo = periodo();
        periodo.encerrar();
        assertFalse(periodo.estaAberto(inicio));
        assertFalse(periodo.venceu(fim.plusDays(1)));
    }
}
