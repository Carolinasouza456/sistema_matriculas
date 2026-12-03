package br.pucminas.matriculas.repository;

import br.pucminas.matriculas.model.NotificacaoCobranca;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CobrancaRepository extends MongoRepository<NotificacaoCobranca, String> {
}
