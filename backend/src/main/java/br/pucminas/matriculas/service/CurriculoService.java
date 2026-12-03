package br.pucminas.matriculas.service;

import br.pucminas.matriculas.dto.Requisicoes.CurriculoForm;
import br.pucminas.matriculas.dto.Requisicoes.OfertaForm;
import br.pucminas.matriculas.dto.Respostas.CurriculoView;
import br.pucminas.matriculas.dto.Respostas.OfertaView;
import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.exception.RegraNegocioException;
import br.pucminas.matriculas.model.Curriculo;
import br.pucminas.matriculas.model.Curso;
import br.pucminas.matriculas.model.Disciplina;
import br.pucminas.matriculas.model.OfertaDisciplina;
import br.pucminas.matriculas.model.PeriodoMatricula;
import br.pucminas.matriculas.model.Usuario;
import br.pucminas.matriculas.repository.CurriculoRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import br.pucminas.matriculas.repository.PeriodoRepository;
import br.pucminas.matriculas.repository.UsuarioRepository;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class CurriculoService {

    private final CurriculoRepository curriculos;
    private final OfertaRepository ofertas;
    private final PeriodoRepository periodos;
    private final UsuarioRepository usuarios;
    private final CursoService cursoService;
    private final DisciplinaService disciplinaService;
    private final UsuarioService usuarioService;

    public CurriculoService(CurriculoRepository curriculos, OfertaRepository ofertas, PeriodoRepository periodos,
            UsuarioRepository usuarios, CursoService cursoService, DisciplinaService disciplinaService,
            UsuarioService usuarioService) {
        this.curriculos = curriculos;
        this.ofertas = ofertas;
        this.periodos = periodos;
        this.usuarios = usuarios;
        this.cursoService = cursoService;
        this.disciplinaService = disciplinaService;
        this.usuarioService = usuarioService;
    }

    public List<CurriculoView> listar() {
        return curriculos.findAll().stream()
                .sorted(Comparator.comparing(Curriculo::getSemestre).reversed())
                .map(this::paraView)
                .toList();
    }

    public CurriculoView gerar(CurriculoForm form) {
        Curso curso = cursoService.buscar(form.cursoId());
        if (curriculos.findByCursoIdAndSemestre(curso.getId(), form.semestre()).isPresent()) {
            throw new RegraNegocioException("Este curso já tem currículo para o semestre " + form.semestre() + ".");
        }
        if (periodoEncerrado(form.semestre())) {
            throw new RegraNegocioException("As matrículas deste semestre já foram encerradas.");
        }

        // valida tudo antes de gravar qualquer coisa
        Set<String> escolhidas = new HashSet<>();
        for (OfertaForm oferta : form.ofertas()) {
            if (!curso.getDisciplinaIds().contains(oferta.disciplinaId())) {
                throw new RegraNegocioException("Só entram no currículo disciplinas do curso.");
            }
            if (!escolhidas.add(oferta.disciplinaId())) {
                throw new RegraNegocioException("Há disciplina repetida no currículo.");
            }
            usuarioService.buscarProfessor(oferta.professorId());
        }

        Curriculo curriculo = new Curriculo();
        curriculo.setCursoId(curso.getId());
        curriculo.setSemestre(form.semestre());
        Curriculo salvo = curriculos.save(curriculo);

        for (OfertaForm item : form.ofertas()) {
            OfertaDisciplina oferta = new OfertaDisciplina();
            oferta.setCurriculoId(salvo.getId());
            oferta.setDisciplinaId(item.disciplinaId());
            oferta.setProfessorId(item.professorId());
            ofertas.save(oferta);
        }
        return paraView(salvo);
    }

    public void excluir(String id) {
        Curriculo curriculo = curriculos.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Currículo não encontrado."));
        List<OfertaDisciplina> lista = ofertas.findByCurriculoId(id);
        if (periodoEncerrado(curriculo.getSemestre()) || lista.stream().anyMatch(o -> o.getTotalInscritos() > 0)) {
            throw new RegraNegocioException("Este currículo já tem matrículas ou o período foi encerrado.");
        }
        ofertas.deleteAll(lista);
        curriculos.delete(curriculo);
    }

    public OfertaView paraView(OfertaDisciplina oferta) {
        Disciplina disciplina = disciplinaService.buscar(oferta.getDisciplinaId());
        String professor = usuarios.findById(oferta.getProfessorId()).map(Usuario::getNome).orElse("");
        return new OfertaView(oferta.getId(), disciplina.getId(), disciplina.getCodigo(), disciplina.getNome(),
                oferta.getProfessorId(), professor, oferta.getTotalInscritos(), OfertaDisciplina.MAXIMO_ALUNOS,
                oferta.getStatus());
    }

    private CurriculoView paraView(Curriculo curriculo) {
        Curso curso = cursoService.buscar(curriculo.getCursoId());
        List<OfertaView> lista = ofertas.findByCurriculoId(curriculo.getId()).stream()
                .map(this::paraView)
                .sorted(Comparator.comparing(OfertaView::codigo))
                .toList();
        return new CurriculoView(curriculo.getId(), curso.getId(), curso.getNome(), curriculo.getSemestre(), lista);
    }

    private boolean periodoEncerrado(String semestre) {
        return periodos.findBySemestre(semestre).map(PeriodoMatricula::isEncerrado).orElse(false);
    }
}
