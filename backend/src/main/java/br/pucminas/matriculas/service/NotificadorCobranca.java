package br.pucminas.matriculas.service;

import br.pucminas.matriculas.model.Aluno;
import br.pucminas.matriculas.model.Disciplina;
import br.pucminas.matriculas.model.Matricula;
import br.pucminas.matriculas.model.NotificacaoCobranca;
import br.pucminas.matriculas.repository.OfertaRepository;
import java.util.List;
import org.springframework.stereotype.Service;

// monta a lista de disciplinas a cobrar e envia ao sistema de cobranças
@Service
public class NotificadorCobranca {

    private final SistemaCobranca sistemaCobranca;
    private final OfertaRepository ofertas;
    private final DisciplinaService disciplinas;

    public NotificadorCobranca(SistemaCobranca sistemaCobranca, OfertaRepository ofertas,
            DisciplinaService disciplinas) {
        this.sistemaCobranca = sistemaCobranca;
        this.ofertas = ofertas;
        this.disciplinas = disciplinas;
    }

    public void notificar(Aluno aluno, Matricula matricula) {
        List<String> nomes = matricula.itensConfirmados().stream()
                .map(item -> ofertas.findById(item.getOfertaId()).orElseThrow())
                .map(oferta -> disciplinas.buscar(oferta.getDisciplinaId()))
                .map(this::descrever)
                .toList();
        sistemaCobranca.notificar(new NotificacaoCobranca(aluno, matricula.getSemestre(), nomes));
    }

    private String descrever(Disciplina disciplina) {
        return disciplina.getCodigo() + " - " + disciplina.getNome();
    }
}
