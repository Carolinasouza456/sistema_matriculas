package br.pucminas.matriculas.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

// uma disciplina dentro do currículo de um semestre, com seu professor
@Document("ofertas")
public class OfertaDisciplina {

    public static final int MINIMO_ALUNOS = 3;
    public static final int MAXIMO_ALUNOS = 60;

    @Id
    private String id;
    private String curriculoId;
    private String disciplinaId;
    private String professorId;
    private int totalInscritos;
    private StatusOferta status = StatusOferta.ABERTA;

    public boolean temVaga() {
        return totalInscritos < MAXIMO_ALUNOS;
    }

    public boolean atingiuMinimo() {
        return totalInscritos >= MINIMO_ALUNOS;
    }

    public void ativar() {
        status = StatusOferta.ATIVA;
    }

    public void cancelar() {
        status = StatusOferta.CANCELADA;
    }

    // chamado no fim do período de matrículas
    public void encerrarInscricoes() {
        if (atingiuMinimo()) {
            ativar();
        } else {
            cancelar();
        }
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getCurriculoId() {
        return curriculoId;
    }

    public void setCurriculoId(String curriculoId) {
        this.curriculoId = curriculoId;
    }

    public String getDisciplinaId() {
        return disciplinaId;
    }

    public void setDisciplinaId(String disciplinaId) {
        this.disciplinaId = disciplinaId;
    }

    public String getProfessorId() {
        return professorId;
    }

    public void setProfessorId(String professorId) {
        this.professorId = professorId;
    }

    public int getTotalInscritos() {
        return totalInscritos;
    }

    public void setTotalInscritos(int totalInscritos) {
        this.totalInscritos = totalInscritos;
    }

    public StatusOferta getStatus() {
        return status;
    }
}
