package br.pucminas.matriculas.model;

import java.time.LocalDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("periodos")
public class PeriodoMatricula {

    @Id
    private String id;
    @Indexed(unique = true)
    private String semestre;
    private LocalDate dataInicio;
    private LocalDate dataFim;
    private boolean encerrado;

    // as datas de início e fim contam como dias abertos
    public boolean estaAberto(LocalDate hoje) {
        return !encerrado && !hoje.isBefore(dataInicio) && !hoje.isAfter(dataFim);
    }

    public boolean venceu(LocalDate hoje) {
        return !encerrado && hoje.isAfter(dataFim);
    }

    public void encerrar() {
        encerrado = true;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getSemestre() {
        return semestre;
    }

    public void setSemestre(String semestre) {
        this.semestre = semestre;
    }

    public LocalDate getDataInicio() {
        return dataInicio;
    }

    public void setDataInicio(LocalDate dataInicio) {
        this.dataInicio = dataInicio;
    }

    public LocalDate getDataFim() {
        return dataFim;
    }

    public void setDataFim(LocalDate dataFim) {
        this.dataFim = dataFim;
    }

    public boolean isEncerrado() {
        return encerrado;
    }
}
