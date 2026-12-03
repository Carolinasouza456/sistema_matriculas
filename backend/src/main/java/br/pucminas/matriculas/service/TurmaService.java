package br.pucminas.matriculas.service;

import br.pucminas.matriculas.dto.Respostas.AlunoTurmaView;
import br.pucminas.matriculas.dto.Respostas.TurmaView;
import br.pucminas.matriculas.exception.AcessoNegadoException;
import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Curriculo;
import br.pucminas.matriculas.model.Disciplina;
import br.pucminas.matriculas.model.OfertaDisciplina;
import br.pucminas.matriculas.repository.CurriculoRepository;
import br.pucminas.matriculas.repository.MatriculaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;

// consultas do professor
@Service
public class TurmaService {

    private final OfertaRepository ofertas;
    private final CurriculoRepository curriculos;
    private final MatriculaRepository matriculas;
    private final CursoService cursos;
    private final DisciplinaService disciplinas;
    private final UsuarioService usuarios;

    public TurmaService(OfertaRepository ofertas, CurriculoRepository curriculos, MatriculaRepository matriculas,
            CursoService cursos, DisciplinaService disciplinas, UsuarioService usuarios) {
        this.ofertas = ofertas;
        this.curriculos = curriculos;
        this.matriculas = matriculas;
        this.cursos = cursos;
        this.disciplinas = disciplinas;
        this.usuarios = usuarios;
    }

    public List<TurmaView> listarTurmas(String professorId) {
        return ofertas.findByProfessorId(professorId).stream()
                .map(this::paraView)
                .sorted(Comparator.comparing(TurmaView::semestre).reversed().thenComparing(TurmaView::codigo))
                .toList();
    }

    public List<AlunoTurmaView> listarAlunos(String professorId, String ofertaId) {
        OfertaDisciplina oferta = ofertas.findById(ofertaId)
                .orElseThrow(() -> new NaoEncontradoException("Turma não encontrada."));
        if (!oferta.getProfessorId().equals(professorId)) {
            throw new AcessoNegadoException("Você só pode consultar as suas turmas.");
        }
        return matriculas.findByItensOfertaId(ofertaId).stream()
                .flatMap(matricula -> matricula.itensConfirmados().stream()
                        .filter(item -> item.getOfertaId().equals(ofertaId))
                        .map(item -> {
                            Aluno aluno = usuarios.buscarAluno(matricula.getAlunoId());
                            return new AlunoTurmaView(aluno.getNome(), aluno.getNumeroMatricula(), item.getTipo());
                        }))
                .sorted(Comparator.comparing(AlunoTurmaView::nome, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    private TurmaView paraView(OfertaDisciplina oferta) {
        Curriculo curriculo = curriculos.findById(oferta.getCurriculoId())
                .orElseThrow(() -> new NaoEncontradoException("Currículo não encontrado."));
        Disciplina disciplina = disciplinas.buscar(oferta.getDisciplinaId());
        return new TurmaView(oferta.getId(), curriculo.getSemestre(),
                cursos.buscar(curriculo.getCursoId()).getNome(), disciplina.getCodigo(), disciplina.getNome(),
                oferta.getTotalInscritos(), oferta.getStatus());
    }
}
