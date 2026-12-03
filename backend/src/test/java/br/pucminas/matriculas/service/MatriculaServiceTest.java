package br.pucminas.matriculas.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.pucminas.matriculas.dto.Requisicoes.InscricaoForm;
import br.pucminas.matriculas.exception.RegraNegocioException;
import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Curriculo;
import br.pucminas.matriculas.model.Curso;
import br.pucminas.matriculas.model.Matricula;
import br.pucminas.matriculas.model.OfertaDisciplina;
import br.pucminas.matriculas.model.PeriodoMatricula;
import br.pucminas.matriculas.model.TipoEscolha;
import br.pucminas.matriculas.repository.CurriculoRepository;
import br.pucminas.matriculas.repository.MatriculaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

// os repositórios são simulados com mockito, então não precisa de banco
class MatriculaServiceTest {

    private final MatriculaRepository matriculas = mock(MatriculaRepository.class);
    private final OfertaRepository ofertas = mock(OfertaRepository.class);
    private final CurriculoRepository curriculos = mock(CurriculoRepository.class);
    private final PeriodoService periodoService = mock(PeriodoService.class);
    private final UsuarioService usuarioService = mock(UsuarioService.class);
    private final CursoService cursoService = mock(CursoService.class);
    private final CurriculoService curriculoService = mock(CurriculoService.class);
    private final NotificadorCobranca notificador = mock(NotificadorCobranca.class);

    private final MatriculaService service = new MatriculaService(matriculas, ofertas, curriculos, periodoService,
            usuarioService, cursoService, curriculoService, notificador);

    private final InscricaoForm pedido = new InscricaoForm("oferta", TipoEscolha.OBRIGATORIA);
    private final Aluno aluno = new Aluno();

    @BeforeEach
    void preparar() {
        aluno.setId("aluno");
        aluno.setCursoId("curso");

        PeriodoMatricula periodo = new PeriodoMatricula();
        periodo.setSemestre("2027/1");

        OfertaDisciplina oferta = new OfertaDisciplina();
        oferta.setId("oferta");
        oferta.setCurriculoId("curriculo");

        Curriculo curriculo = new Curriculo();
        curriculo.setCursoId("curso");
        curriculo.setSemestre("2027/1");

        when(usuarioService.buscarAluno("aluno")).thenReturn(aluno);
        when(cursoService.buscar("curso")).thenReturn(new Curso());
        when(periodoService.exigirPeriodoAberto()).thenReturn(periodo);
        when(periodoService.periodoAtual()).thenReturn(Optional.empty());
        when(ofertas.findById("oferta")).thenReturn(Optional.of(oferta));
        when(curriculos.findById("curriculo")).thenReturn(Optional.of(curriculo));
        when(matriculas.findByAlunoIdAndSemestre("aluno", "2027/1")).thenReturn(Optional.empty());
    }

    @Test
    void matriculaGravaENotificaACobranca() {
        when(ofertas.ocuparVaga("oferta", 60)).thenReturn(1L);

        service.matricular("aluno", pedido);

        verify(matriculas).save(any(Matricula.class));
        verify(notificador).notificar(any(Aluno.class), any(Matricula.class));
    }

    @Test
    void disciplinaLotadaNaoGravaNada() {
        when(ofertas.ocuparVaga("oferta", 60)).thenReturn(0L);

        assertThrows(RegraNegocioException.class, () -> service.matricular("aluno", pedido));

        verify(matriculas, never()).save(any(Matricula.class));
        verify(notificador, never()).notificar(any(Aluno.class), any(Matricula.class));
    }

    @Test
    void foraDoPeriodoNaoMatricula() {
        when(periodoService.exigirPeriodoAberto()).thenThrow(new RegraNegocioException("fechado"));

        assertThrows(RegraNegocioException.class, () -> service.matricular("aluno", pedido));

        verify(matriculas, never()).save(any(Matricula.class));
    }

    @Test
    void devolveAVagaSeAGravacaoFalhar() {
        when(ofertas.ocuparVaga("oferta", 60)).thenReturn(1L);
        when(matriculas.save(any(Matricula.class))).thenThrow(new IllegalStateException("falha"));

        assertThrows(IllegalStateException.class, () -> service.matricular("aluno", pedido));

        verify(ofertas).liberarVaga("oferta");
    }
}
