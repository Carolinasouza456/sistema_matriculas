package br.pucminas.matriculas.service;

import br.pucminas.matriculas.dto.Requisicoes.InscricaoForm;
import br.pucminas.matriculas.dto.Respostas.OfertaAlunoView;
import br.pucminas.matriculas.dto.Respostas.PainelAlunoView;
import br.pucminas.matriculas.dto.Respostas.PeriodoView;
import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.exception.RegraNegocioException;
import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Curriculo;
import br.pucminas.matriculas.model.ItemMatricula;
import br.pucminas.matriculas.model.Matricula;
import br.pucminas.matriculas.model.OfertaDisciplina;
import br.pucminas.matriculas.model.PeriodoMatricula;
import br.pucminas.matriculas.model.TipoEscolha;
import br.pucminas.matriculas.repository.CurriculoRepository;
import br.pucminas.matriculas.repository.MatriculaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

// matrícula e cancelamento feitos pelo aluno
@Service
public class MatriculaService {

    private final MatriculaRepository matriculas;
    private final OfertaRepository ofertas;
    private final CurriculoRepository curriculos;
    private final PeriodoService periodoService;
    private final UsuarioService usuarioService;
    private final CursoService cursoService;
    private final CurriculoService curriculoService;
    private final NotificadorCobranca notificador;

    public MatriculaService(MatriculaRepository matriculas, OfertaRepository ofertas, CurriculoRepository curriculos,
            PeriodoService periodoService, UsuarioService usuarioService, CursoService cursoService,
            CurriculoService curriculoService, NotificadorCobranca notificador) {
        this.matriculas = matriculas;
        this.ofertas = ofertas;
        this.curriculos = curriculos;
        this.periodoService = periodoService;
        this.usuarioService = usuarioService;
        this.cursoService = cursoService;
        this.curriculoService = curriculoService;
        this.notificador = notificador;
    }

    public PainelAlunoView painel(String alunoId) {
        Aluno aluno = usuarioService.buscarAluno(alunoId);
        String curso = cursoService.buscar(aluno.getCursoId()).getNome();
        Optional<PeriodoMatricula> periodo = periodoService.periodoAtual();
        if (periodo.isEmpty()) {
            return montarPainel(null, curso, List.of(), null);
        }

        String semestre = periodo.get().getSemestre();
        Matricula matricula = matriculas.findByAlunoIdAndSemestre(alunoId, semestre).orElse(null);
        List<OfertaAlunoView> lista = curriculos.findByCursoIdAndSemestre(aluno.getCursoId(), semestre)
                .map(curriculo -> ofertas.findByCurriculoId(curriculo.getId()))
                .orElse(List.of())
                .stream()
                .map(oferta -> paraView(oferta, matricula))
                .sorted(Comparator.comparing(view -> view.oferta().codigo()))
                .toList();
        return montarPainel(PeriodoView.de(periodo.get()), curso, lista, matricula);
    }

    public PainelAlunoView matricular(String alunoId, InscricaoForm form) {
        Aluno aluno = usuarioService.buscarAluno(alunoId);
        PeriodoMatricula periodo = periodoService.exigirPeriodoAberto();
        OfertaDisciplina oferta = ofertas.findById(form.ofertaId())
                .orElseThrow(() -> new NaoEncontradoException("Disciplina não encontrada no currículo."));
        Curriculo curriculo = curriculos.findById(oferta.getCurriculoId())
                .orElseThrow(() -> new NaoEncontradoException("Currículo não encontrado."));
        if (!curriculo.getCursoId().equals(aluno.getCursoId())
                || !curriculo.getSemestre().equals(periodo.getSemestre())) {
            throw new RegraNegocioException("Esta disciplina não faz parte do seu currículo neste semestre.");
        }

        Matricula matricula = matriculas.findByAlunoIdAndSemestre(alunoId, periodo.getSemestre())
                .orElseGet(() -> new Matricula(alunoId, periodo.getSemestre()));
        matricula.adicionarItem(oferta.getId(), form.tipo());

        if (ofertas.ocuparVaga(oferta.getId(), OfertaDisciplina.MAXIMO_ALUNOS) == 0) {
            throw new RegraNegocioException("Inscrições encerradas: a disciplina atingiu 60 alunos.");
        }
        try {
            matriculas.save(matricula);
        } catch (RuntimeException erro) {
            // se a matrícula não foi gravada, devolve a vaga
            ofertas.liberarVaga(oferta.getId());
            throw erro;
        }

        notificador.notificar(aluno, matricula);
        return painel(alunoId);
    }

    public PainelAlunoView cancelar(String alunoId, String ofertaId) {
        Aluno aluno = usuarioService.buscarAluno(alunoId);
        PeriodoMatricula periodo = periodoService.exigirPeriodoAberto();
        Matricula matricula = matriculas.findByAlunoIdAndSemestre(alunoId, periodo.getSemestre())
                .orElseThrow(() -> new RegraNegocioException("Você não está matriculado nesta disciplina."));
        matricula.removerItem(ofertaId);
        matriculas.save(matricula);
        ofertas.liberarVaga(ofertaId);

        notificador.notificar(aluno, matricula);
        return painel(alunoId);
    }

    private OfertaAlunoView paraView(OfertaDisciplina oferta, Matricula matricula) {
        Optional<ItemMatricula> item = Optional.ofNullable(matricula).flatMap(m -> m.buscarItem(oferta.getId()));
        return new OfertaAlunoView(curriculoService.paraView(oferta),
                item.map(ItemMatricula::getTipo).orElse(null),
                item.map(ItemMatricula::getStatus).orElse(null));
    }

    private PainelAlunoView montarPainel(PeriodoView periodo, String curso, List<OfertaAlunoView> lista,
            Matricula matricula) {
        long obrigatorias = matricula == null ? 0 : matricula.contar(TipoEscolha.OBRIGATORIA);
        long optativas = matricula == null ? 0 : matricula.contar(TipoEscolha.OPTATIVA);
        return new PainelAlunoView(periodo, curso, lista, obrigatorias, optativas, Matricula.MAXIMO_OBRIGATORIAS,
                Matricula.MAXIMO_OPTATIVAS, OfertaDisciplina.MINIMO_ALUNOS);
    }
}
