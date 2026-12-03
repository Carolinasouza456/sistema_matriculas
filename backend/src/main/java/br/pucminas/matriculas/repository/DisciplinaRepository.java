package br.pucminas.matriculas.repository;

import br.pucminas.matriculas.model.Disciplina;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface DisciplinaRepository extends MongoRepository<Disciplina, String> {

    Optional<Disciplina> findByCodigo(String codigo);
}
