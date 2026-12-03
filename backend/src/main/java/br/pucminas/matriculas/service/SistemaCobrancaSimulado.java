package br.pucminas.matriculas.service;

import br.pucminas.matriculas.model.NotificacaoCobranca;
import br.pucminas.matriculas.repository.CobrancaRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

// substitui o sistema de cobranças real no protótipo: registra no banco e no log
@Service
public class SistemaCobrancaSimulado implements SistemaCobranca {

    private static final Logger LOG = LoggerFactory.getLogger(SistemaCobrancaSimulado.class);

    private final CobrancaRepository cobrancas;

    public SistemaCobrancaSimulado(CobrancaRepository cobrancas) {
        this.cobrancas = cobrancas;
    }

    @Override
    public void notificar(NotificacaoCobranca notificacao) {
        cobrancas.save(notificacao);
        LOG.info("cobrança notificada: aluno {} semestre {} disciplinas {}",
                notificacao.getNumeroMatricula(), notificacao.getSemestre(), notificacao.getDisciplinas());
    }
}
