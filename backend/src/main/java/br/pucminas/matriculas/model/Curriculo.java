package br.pucminas.matriculas.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

// currículo de um curso em um semestre; as disciplinas ofertadas ficam em OfertaDisciplina
@Document("curriculos")
@CompoundIndex(name = "curso_semestre", def = "{'cursoId': 1, 'semestre': 1}", unique = true)
public class Curriculo {

    @Id
    private String id;
    private String cursoId;
    private String semestre;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getCursoId() {
        return cursoId;
    }

    public void setCursoId(String cursoId) {
        this.cursoId = cursoId;
    }

    public String getSemestre() {
        return semestre;
    }

    public void setSemestre(String semestre) {
        this.semestre = semestre;
    }
}
