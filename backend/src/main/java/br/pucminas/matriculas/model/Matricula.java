package br.pucminas.matriculas.model;

import br.pucminas.matriculas.exception.RegraNegocioException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

// a matrícula de um aluno em um semestre
@Document("matriculas")
@CompoundIndex(name = "aluno_semestre", def = "{'alunoId': 1, 'semestre': 1}", unique = true)
public class Matricula {

    public static final int MAXIMO_OBRIGATORIAS = 4;
    public static final int MAXIMO_OPTATIVAS = 2;

    @Id
    private String id;
    // impede que duas telas abertas ao mesmo tempo passem do limite
    @Version
    private Long versao;
    private String alunoId;
    private String semestre;
    private List<ItemMatricula> itens = new ArrayList<>();

    public Matricula() {
    }

    public Matricula(String alunoId, String semestre) {
        this.alunoId = alunoId;
        this.semestre = semestre;
    }

    public void adicionarItem(String ofertaId, TipoEscolha tipo) {
        if (buscarItem(ofertaId).isPresent()) {
            throw new RegraNegocioException("Você já está matriculado nesta disciplina.");
        }
        if (tipo == TipoEscolha.OBRIGATORIA && contar(tipo) >= MAXIMO_OBRIGATORIAS) {
            throw new RegraNegocioException("Limite de 4 disciplinas obrigatórias (1ª opção) atingido.");
        }
        if (tipo == TipoEscolha.OPTATIVA && contar(tipo) >= MAXIMO_OPTATIVAS) {
            throw new RegraNegocioException("Limite de 2 disciplinas optativas (alternativas) atingido.");
        }
        itens.add(new ItemMatricula(ofertaId, tipo));
    }

    public void removerItem(String ofertaId) {
        if (!itens.removeIf(item -> item.getOfertaId().equals(ofertaId))) {
            throw new RegraNegocioException("Você não está matriculado nesta disciplina.");
        }
    }

    public Optional<ItemMatricula> buscarItem(String ofertaId) {
        return itens.stream().filter(item -> item.getOfertaId().equals(ofertaId)).findFirst();
    }

    public long contar(TipoEscolha tipo) {
        return itensConfirmados().stream().filter(item -> item.getTipo() == tipo).count();
    }

    public List<ItemMatricula> itensConfirmados() {
        return itens.stream().filter(item -> item.getStatus() == StatusItem.CONFIRMADA).toList();
    }

    public void marcarDisciplinaCancelada(String ofertaId) {
        buscarItem(ofertaId).ifPresent(ItemMatricula::marcarDisciplinaCancelada);
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getAlunoId() {
        return alunoId;
    }

    public String getSemestre() {
        return semestre;
    }

    public List<ItemMatricula> getItens() {
        return itens;
    }
}
