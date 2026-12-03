package br.pucminas.matriculas.model;

import java.time.Instant;
import java.util.List;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

// o que o sistema de cobranças recebe: as disciplinas atuais do aluno no semestre
@Document("cobrancas")
public class NotificacaoCobranca {

    @Id
    private String id;
    private String alunoNome;
    private String numeroMatricula;
    private String semestre;
    private List<String> disciplinas;
    private Instant notificadoEm;

    public NotificacaoCobranca() {
    }

    // o id junta aluno e semestre, então uma nova notificação substitui a anterior
    public NotificacaoCobranca(Aluno aluno, String semestre, List<String> disciplinas) {
        this.id = aluno.getId() + ":" + semestre;
        this.alunoNome = aluno.getNome();
        this.numeroMatricula = aluno.getNumeroMatricula();
        this.semestre = semestre;
        this.disciplinas = disciplinas;
        this.notificadoEm = Instant.now();
    }

    public String getId() {
        return id;
    }

    public String getAlunoNome() {
        return alunoNome;
    }

    public String getNumeroMatricula() {
        return numeroMatricula;
    }

    public String getSemestre() {
        return semestre;
    }

    public List<String> getDisciplinas() {
        return disciplinas;
    }

    public Instant getNotificadoEm() {
        return notificadoEm;
    }
}
