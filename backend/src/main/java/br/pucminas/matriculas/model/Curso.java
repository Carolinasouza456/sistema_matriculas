package br.pucminas.matriculas.model;

import java.util.ArrayList;
import java.util.List;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("cursos")
public class Curso {

    @Id
    private String id;
    private String nome;
    private int numeroCreditos;
    private List<String> disciplinaIds = new ArrayList<>();

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public int getNumeroCreditos() {
        return numeroCreditos;
    }

    public void setNumeroCreditos(int numeroCreditos) {
        this.numeroCreditos = numeroCreditos;
    }

    public List<String> getDisciplinaIds() {
        return disciplinaIds;
    }

    public void setDisciplinaIds(List<String> disciplinaIds) {
        this.disciplinaIds = new ArrayList<>(disciplinaIds);
    }
}
