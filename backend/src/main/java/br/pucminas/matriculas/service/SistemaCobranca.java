package br.pucminas.matriculas.service;

import br.pucminas.matriculas.model.NotificacaoCobranca;

// sistema externo: o de matrículas só precisa avisá-lo
public interface SistemaCobranca {

    void notificar(NotificacaoCobranca notificacao);
}
