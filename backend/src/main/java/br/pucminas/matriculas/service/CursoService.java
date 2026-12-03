package br.pucminas.matriculas.service;

import br.pucminas.matriculas.dto.Requisicoes.CursoForm;
import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.exception.RegraNegocioException;
import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Curso;
import br.pucminas.matriculas.model.Perfil;
import br.pucminas.matriculas.repository.CurriculoRepository;
import br.pucminas.matriculas.repository.CursoRepository;
import br.pucminas.matriculas.repository.DisciplinaRepository;
import br.pucminas.matriculas.repository.UsuarioRepository;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class CursoService {

    private final CursoRepository cursos;
    private final DisciplinaRepository disciplinas;
    private final CurriculoRepository curriculos;
    private final UsuarioRepository usuarios;

    public CursoService(CursoRepository cursos, DisciplinaRepository disciplinas, CurriculoRepository curriculos,
            UsuarioRepository usuarios) {
        this.cursos = cursos;
        this.disciplinas = disciplinas;
        this.curriculos = curriculos;
        this.usuarios = usuarios;
    }

    public List<Curso> listar() {
        return cursos.findAll().stream()
                .sorted(Comparator.comparing(Curso::getNome, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    public Curso salvar(String id, CursoForm form) {
        Curso curso = id == null ? new Curso() : buscar(id);
        String nome = form.nome().trim();
        boolean repetido = cursos.findAll().stream()
                .anyMatch(outro -> outro.getNome().equalsIgnoreCase(nome) && !outro.getId().equals(id));
        if (repetido) {
            throw new RegraNegocioException("Já existe um curso com este nome.");
        }
        List<String> ids = form.disciplinaIds().stream().distinct().toList();
        if (!ids.stream().allMatch(disciplinas::existsById)) {
            throw new NaoEncontradoException("Disciplina não encontrada.");
        }
        curso.setNome(nome);
        curso.setNumeroCreditos(form.numeroCreditos());
        curso.setDisciplinaIds(ids);
        return cursos.save(curso);
    }

    public void excluir(String id) {
        Curso curso = buscar(id);
        boolean temAlunos = usuarios.findByPerfil(Perfil.ALUNO).stream()
                .anyMatch(u -> id.equals(((Aluno) u).getCursoId()));
        if (temAlunos || !curriculos.findByCursoId(id).isEmpty()) {
            throw new RegraNegocioException("Este curso tem alunos ou currículos e não pode ser excluído.");
        }
        cursos.delete(curso);
    }

    public Curso buscar(String id) {
        return cursos.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Curso não encontrado."));
    }
}
