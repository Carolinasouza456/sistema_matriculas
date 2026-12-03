package br.pucminas.matriculas.service;

import br.pucminas.matriculas.dto.Requisicoes.AlunoForm;
import br.pucminas.matriculas.dto.Requisicoes.ProfessorForm;
import br.pucminas.matriculas.dto.Respostas.AlunoView;
import br.pucminas.matriculas.dto.Respostas.ProfessorView;
import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.exception.RegraNegocioException;
import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Curso;
import br.pucminas.matriculas.model.Perfil;
import br.pucminas.matriculas.model.Professor;
import br.pucminas.matriculas.model.Usuario;
import br.pucminas.matriculas.repository.CursoRepository;
import br.pucminas.matriculas.repository.MatriculaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import br.pucminas.matriculas.repository.UsuarioRepository;
import java.nio.charset.StandardCharsets;
import java.util.Comparator;
import java.util.List;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

// cadastro de alunos e professores feito pela secretaria
@Service
public class UsuarioService {

    private final UsuarioRepository usuarios;
    private final CursoRepository cursos;
    private final MatriculaRepository matriculas;
    private final OfertaRepository ofertas;
    private final PasswordEncoder codificador;

    public UsuarioService(UsuarioRepository usuarios, CursoRepository cursos, MatriculaRepository matriculas,
            OfertaRepository ofertas, PasswordEncoder codificador) {
        this.usuarios = usuarios;
        this.cursos = cursos;
        this.matriculas = matriculas;
        this.ofertas = ofertas;
        this.codificador = codificador;
    }

    public List<ProfessorView> listarProfessores() {
        return usuarios.findByPerfil(Perfil.PROFESSOR).stream()
                .sorted(Comparator.comparing(Usuario::getNome, String.CASE_INSENSITIVE_ORDER))
                .map(p -> new ProfessorView(p.getId(), p.getNome(), p.getLogin()))
                .toList();
    }

    public ProfessorView salvarProfessor(String id, ProfessorForm form) {
        Professor professor = id == null ? new Professor() : buscarProfessor(id);
        preencher(professor, form.nome(), form.login(), form.senha());
        Usuario salvo = usuarios.save(professor);
        return new ProfessorView(salvo.getId(), salvo.getNome(), salvo.getLogin());
    }

    public void excluirProfessor(String id) {
        Professor professor = buscarProfessor(id);
        if (!ofertas.findByProfessorId(id).isEmpty()) {
            throw new RegraNegocioException("Este professor está em um currículo e não pode ser excluído.");
        }
        usuarios.delete(professor);
    }

    public Professor buscarProfessor(String id) {
        return usuarios.findById(id)
                .filter(u -> u instanceof Professor)
                .map(u -> (Professor) u)
                .orElseThrow(() -> new NaoEncontradoException("Professor não encontrado."));
    }

    public List<AlunoView> listarAlunos() {
        return usuarios.findByPerfil(Perfil.ALUNO).stream()
                .map(u -> (Aluno) u)
                .sorted(Comparator.comparing(Aluno::getNome, String.CASE_INSENSITIVE_ORDER))
                .map(this::paraView)
                .toList();
    }

    public AlunoView salvarAluno(String id, AlunoForm form) {
        Aluno aluno = id == null ? new Aluno() : buscarAluno(id);
        if (!cursos.existsById(form.cursoId())) {
            throw new NaoEncontradoException("Curso não encontrado.");
        }
        if (id != null && !form.cursoId().equals(aluno.getCursoId()) && !matriculas.findByAlunoId(id).isEmpty()) {
            throw new RegraNegocioException("Este aluno já tem matrículas; o curso não pode ser trocado.");
        }
        String numero = form.numeroMatricula().trim();
        boolean numeroRepetido = usuarios.findByPerfil(Perfil.ALUNO).stream()
                .map(u -> (Aluno) u)
                .anyMatch(outro -> numero.equals(outro.getNumeroMatricula()) && !outro.getId().equals(id));
        if (numeroRepetido) {
            throw new RegraNegocioException("Já existe um aluno com este número de matrícula.");
        }
        preencher(aluno, form.nome(), form.login(), form.senha());
        aluno.setNumeroMatricula(numero);
        aluno.setCursoId(form.cursoId());
        return paraView(usuarios.save(aluno));
    }

    public void excluirAluno(String id) {
        Aluno aluno = buscarAluno(id);
        if (!matriculas.findByAlunoId(id).isEmpty()) {
            throw new RegraNegocioException("Este aluno tem matrículas e não pode ser excluído.");
        }
        usuarios.delete(aluno);
    }

    public Aluno buscarAluno(String id) {
        return usuarios.findById(id)
                .filter(u -> u instanceof Aluno)
                .map(u -> (Aluno) u)
                .orElseThrow(() -> new NaoEncontradoException("Aluno não encontrado."));
    }

    private AlunoView paraView(Aluno aluno) {
        String curso = cursos.findById(aluno.getCursoId()).map(Curso::getNome).orElse("");
        return new AlunoView(aluno.getId(), aluno.getNome(), aluno.getLogin(), aluno.getNumeroMatricula(),
                aluno.getCursoId(), curso);
    }

    // dados comuns a todo usuário
    private void preencher(Usuario usuario, String nome, String login, String senha) {
        String loginNormalizado = login.trim().toLowerCase();
        usuarios.findByLogin(loginNormalizado)
                .filter(outro -> !outro.getId().equals(usuario.getId()))
                .ifPresent(outro -> {
                    throw new RegraNegocioException("Este nome de usuário já está em uso.");
                });

        boolean novaSenha = senha != null && !senha.isBlank();
        if (usuario.getId() == null && !novaSenha) {
            throw new RegraNegocioException("Informe uma senha para o novo usuário.");
        }
        if (novaSenha) {
            if (senha.length() < 6 || senha.getBytes(StandardCharsets.UTF_8).length > 72) {
                throw new RegraNegocioException("A senha deve ter entre 6 e 72 caracteres.");
            }
            usuario.setSenhaHash(codificador.encode(senha));
        }
        usuario.setNome(nome.trim());
        usuario.setLogin(loginNormalizado);
    }
}
