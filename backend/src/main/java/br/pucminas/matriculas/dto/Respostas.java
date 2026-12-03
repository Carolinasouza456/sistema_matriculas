package br.pucminas.matriculas.dto;

import br.pucminas.matriculas.model.Perfil;
import br.pucminas.matriculas.model.PeriodoMatricula;
import br.pucminas.matriculas.model.StatusItem;
import br.pucminas.matriculas.model.StatusOferta;
import br.pucminas.matriculas.model.TipoEscolha;
import br.pucminas.matriculas.model.Usuario;
import java.time.LocalDate;
import java.util.List;

// o que a api devolve; nenhuma resposta leva o hash da senha
public final class Respostas {

    private Respostas() {
    }

    public record Mensagem(String mensagem) {
    }

    public record UsuarioView(String id, String nome, String login, Perfil perfil) {

        public static UsuarioView de(Usuario usuario) {
            return new UsuarioView(usuario.getId(), usuario.getNome(), usuario.getLogin(), usuario.getPerfil());
        }
    }

    public record LoginView(String token, UsuarioView usuario) {
    }

    public record ProfessorView(String id, String nome, String login) {
    }

    public record AlunoView(String id, String nome, String login, String numeroMatricula, String cursoId,
            String curso) {
    }

    public record OfertaView(String id, String disciplinaId, String codigo, String disciplina, String professorId,
            String professor, int inscritos, int maximo, StatusOferta status) {
    }

    public record CurriculoView(String id, String cursoId, String curso, String semestre, List<OfertaView> ofertas) {
    }

    public record PeriodoView(String id, String semestre, LocalDate dataInicio, LocalDate dataFim,
            boolean encerrado, boolean aberto) {

        public static PeriodoView de(PeriodoMatricula periodo) {
            return new PeriodoView(periodo.getId(), periodo.getSemestre(), periodo.getDataInicio(),
                    periodo.getDataFim(), periodo.isEncerrado(), periodo.estaAberto(LocalDate.now()));
        }
    }

    // minhaEscolha e minhaSituacao vêm vazias quando o aluno não se matriculou na disciplina
    public record OfertaAlunoView(OfertaView oferta, TipoEscolha minhaEscolha, StatusItem minhaSituacao) {
    }

    public record PainelAlunoView(PeriodoView periodo, String curso, List<OfertaAlunoView> ofertas,
            long obrigatorias, long optativas, int maximoObrigatorias, int maximoOptativas, int minimoAlunos) {
    }

    public record TurmaView(String ofertaId, String semestre, String curso, String codigo, String disciplina,
            int inscritos, StatusOferta status) {
    }

    public record AlunoTurmaView(String nome, String numeroMatricula, TipoEscolha tipo) {
    }
}
