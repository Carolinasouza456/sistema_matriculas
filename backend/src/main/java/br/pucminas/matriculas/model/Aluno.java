package br.pucminas.matriculas.model;

public class Aluno extends Usuario {

    private String numeroMatricula;
    private String cursoId;

    public Aluno() {
        super(Perfil.ALUNO);
    }

    public String getNumeroMatricula() {
        return numeroMatricula;
    }

    public void setNumeroMatricula(String numeroMatricula) {
        this.numeroMatricula = numeroMatricula;
    }

    public String getCursoId() {
        return cursoId;
    }

    public void setCursoId(String cursoId) {
        this.cursoId = cursoId;
    }
}
