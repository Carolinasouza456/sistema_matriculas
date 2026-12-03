package br.pucminas.matriculas.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Curriculo;
import br.pucminas.matriculas.model.Matricula;
import br.pucminas.matriculas.model.OfertaDisciplina;
import br.pucminas.matriculas.model.PeriodoMatricula;
import br.pucminas.matriculas.model.StatusItem;
import br.pucminas.matriculas.model.StatusOferta;
import br.pucminas.matriculas.model.TipoEscolha;
import br.pucminas.matriculas.repository.CurriculoRepository;
import br.pucminas.matriculas.repository.MatriculaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import br.pucminas.matriculas.repository.PeriodoRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class PeriodoServiceTest {

    private final PeriodoRepository periodos = mock(PeriodoRepository.class);
    private final CurriculoRepository curriculos = mock(CurriculoRepository.class);
    private final OfertaRepository ofertas = mock(OfertaRepository.class);
    private final MatriculaRepository matriculas = mock(MatriculaRepository.class);
    private final UsuarioService usuarios = mock(UsuarioService.class);
    private final NotificadorCobranca notificador = mock(NotificadorCobranca.class);

    private final PeriodoService service = new PeriodoService(periodos, curriculos, ofertas, matriculas, usuarios,
            notificador);

    @Test
    void encerrarAtivaComTresECancelaComDois() {
        PeriodoMatricula periodo = new PeriodoMatricula();
        periodo.setSemestre("2027/1");
        Curriculo curriculo = new Curriculo();
        curriculo.setId("curriculo");

        OfertaDisciplina cheia = new OfertaDisciplina();
        cheia.setId("cheia");
        cheia.setTotalInscritos(3);
        OfertaDisciplina vazia = new OfertaDisciplina();
        vazia.setId("vazia");
        vazia.setTotalInscritos(2);

        Matricula matricula = new Matricula("aluno", "2027/1");
        matricula.adicionarItem("vazia", TipoEscolha.OBRIGATORIA);
        Aluno aluno = new Aluno();

        when(periodos.findById("periodo")).thenReturn(Optional.of(periodo));
        when(curriculos.findBySemestre("2027/1")).thenReturn(List.of(curriculo));
        when(ofertas.findByCurriculoId("curriculo")).thenReturn(List.of(cheia, vazia));
        when(matriculas.findByItensOfertaId("vazia")).thenReturn(List.of(matricula));
        when(matriculas.findBySemestre("2027/1")).thenReturn(List.of(matricula));
        when(usuarios.buscarAluno("aluno")).thenReturn(aluno);

        service.encerrar("periodo");

        assertEquals(StatusOferta.ATIVA, cheia.getStatus());
        assertEquals(StatusOferta.CANCELADA, vazia.getStatus());
        assertEquals(StatusItem.DISCIPLINA_CANCELADA, matricula.getItens().get(0).getStatus());
        verify(notificador).notificar(aluno, matricula);
    }
}
