package br.pucminas.matriculas.config;

import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Curriculo;
import br.pucminas.matriculas.model.Curso;
import br.pucminas.matriculas.model.Disciplina;
import br.pucminas.matriculas.model.Matricula;
import br.pucminas.matriculas.model.OfertaDisciplina;
import br.pucminas.matriculas.model.Perfil;
import br.pucminas.matriculas.model.PeriodoMatricula;
import br.pucminas.matriculas.model.Professor;
import br.pucminas.matriculas.model.Secretaria;
import br.pucminas.matriculas.model.TipoEscolha;
import br.pucminas.matriculas.model.Usuario;
import br.pucminas.matriculas.repository.CurriculoRepository;
import br.pucminas.matriculas.repository.CursoRepository;
import br.pucminas.matriculas.repository.DisciplinaRepository;
import br.pucminas.matriculas.repository.MatriculaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import br.pucminas.matriculas.repository.PeriodoRepository;
import br.pucminas.matriculas.repository.UsuarioRepository;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

// roda quando a aplicação sobe: garante a conta da secretaria e, se pedido, dados de demonstração
@Component
public class DadosIniciais implements CommandLineRunner {

    private static final String SENHA_DEMO = "123456";

    private final UsuarioRepository usuarios;
    private final DisciplinaRepository disciplinas;
    private final CursoRepository cursos;
    private final CurriculoRepository curriculos;
    private final OfertaRepository ofertas;
    private final PeriodoRepository periodos;
    private final MatriculaRepository matriculas;
    private final PasswordEncoder codificador;

    @Value("${app.secretaria.login}")
    private String loginSecretaria;

    @Value("${app.secretaria.senha}")
    private String senhaSecretaria;

    @Value("${app.dados-demo}")
    private boolean dadosDemo;

    public DadosIniciais(UsuarioRepository usuarios, DisciplinaRepository disciplinas, CursoRepository cursos,
            CurriculoRepository curriculos, OfertaRepository ofertas, PeriodoRepository periodos,
            MatriculaRepository matriculas, PasswordEncoder codificador) {
        this.usuarios = usuarios;
        this.disciplinas = disciplinas;
        this.cursos = cursos;
        this.curriculos = curriculos;
        this.ofertas = ofertas;
        this.periodos = periodos;
        this.matriculas = matriculas;
        this.codificador = codificador;
    }

    @Override
    public void run(String... args) {
        if (usuarios.findByPerfil(Perfil.SECRETARIA).isEmpty()) {
            salvarUsuario(new Secretaria(), "Secretaria Acadêmica", loginSecretaria,
                    codificador.encode(senhaSecretaria));
        }
        // só cria a demonstração em um banco sem cursos
        if (dadosDemo && cursos.count() == 0) {
            criarDemonstracao();
        }
    }

    private void criarDemonstracao() {
        String hash = codificador.encode(SENHA_DEMO);

        Disciplina algoritmos = disciplina("ES101", "Algoritmos e Estruturas de Dados");
        Disciplina web = disciplina("ES102", "Desenvolvimento de Aplicações Web");
        Disciplina modular = disciplina("ES103", "Programação Modular");
        Disciplina banco = disciplina("ES104", "Banco de Dados");
        Disciplina requisitos = disciplina("ES105", "Engenharia de Requisitos");
        Disciplina arquitetura = disciplina("ES106", "Arquitetura de Software");
        Disciplina ihc = disciplina("ES107", "Interação Humano-Computador");
        Disciplina redes = disciplina("ES108", "Redes de Computadores");
        List<Disciplina> grade = List.of(algoritmos, web, modular, banco, requisitos, arquitetura, ihc, redes);

        Curso curso = new Curso();
        curso.setNome("Engenharia de Software");
        curso.setNumeroCreditos(192);
        curso.setDisciplinaIds(grade.stream().map(Disciplina::getId).toList());
        curso = cursos.save(curso);

        List<Usuario> professores = List.of(
                salvarUsuario(new Professor(), "Helena Duarte", "helena", hash),
                salvarUsuario(new Professor(), "Otávio Mendes", "otavio", hash),
                salvarUsuario(new Professor(), "Beatriz Nogueira", "beatriz", hash));

        // marina começa sem matrículas, para a demonstração ao vivo
        aluno("Marina Alves", "marina", "2027001", curso, hash);
        Aluno pedro = aluno("Pedro Rocha", "pedro", "2027002", curso, hash);
        Aluno julia = aluno("Júlia Campos", "julia", "2027003", curso, hash);
        aluno("Rafael Lima", "rafael", "2027004", curso, hash);

        String semestre = "2027/1";
        PeriodoMatricula periodo = new PeriodoMatricula();
        periodo.setSemestre(semestre);
        periodo.setDataInicio(LocalDate.now().minusDays(1));
        periodo.setDataFim(LocalDate.now().plusDays(15));
        periodos.save(periodo);

        Curriculo curriculo = new Curriculo();
        curriculo.setCursoId(curso.getId());
        curriculo.setSemestre(semestre);
        curriculo = curriculos.save(curriculo);

        List<OfertaDisciplina> lista = new ArrayList<>();
        for (int i = 0; i < grade.size(); i++) {
            OfertaDisciplina oferta = new OfertaDisciplina();
            oferta.setCurriculoId(curriculo.getId());
            oferta.setDisciplinaId(grade.get(i).getId());
            oferta.setProfessorId(professores.get(i % professores.size()).getId());
            lista.add(ofertas.save(oferta));
        }

        // ihc começa com 2 inscritos: o próximo faz a turma atingir o mínimo
        OfertaDisciplina ofertaIhc = lista.get(6);
        // redes começa com 59 inscritos: o próximo ocupa a última vaga
        OfertaDisciplina ofertaRedes = lista.get(7);

        for (Aluno colega : List.of(pedro, julia)) {
            inscrever(colega, semestre, ofertaIhc);
        }
        for (int i = 1; i <= 59; i++) {
            String numero = String.format("%02d", i);
            Aluno ficticio = aluno("Aluno Fictício " + numero, "ficticio" + numero, "20269" + numero, curso, hash);
            inscrever(ficticio, semestre, ofertaRedes);
        }
        ofertaIhc.setTotalInscritos(2);
        ofertaRedes.setTotalInscritos(59);
        ofertas.save(ofertaIhc);
        ofertas.save(ofertaRedes);
    }

    private void inscrever(Aluno aluno, String semestre, OfertaDisciplina oferta) {
        Matricula matricula = new Matricula(aluno.getId(), semestre);
        matricula.adicionarItem(oferta.getId(), TipoEscolha.OBRIGATORIA);
        matriculas.save(matricula);
    }

    private Disciplina disciplina(String codigo, String nome) {
        Disciplina disciplina = new Disciplina();
        disciplina.setCodigo(codigo);
        disciplina.setNome(nome);
        return disciplinas.save(disciplina);
    }

    private Aluno aluno(String nome, String login, String numero, Curso curso, String hash) {
        Aluno aluno = new Aluno();
        aluno.setNumeroMatricula(numero);
        aluno.setCursoId(curso.getId());
        return (Aluno) salvarUsuario(aluno, nome, login, hash);
    }

    private Usuario salvarUsuario(Usuario usuario, String nome, String login, String hash) {
        usuario.setNome(nome);
        usuario.setLogin(login);
        usuario.setSenhaHash(hash);
        return usuarios.save(usuario);
    }
}
