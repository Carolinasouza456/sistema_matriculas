package br.pucminas.matriculas.repository;

import br.pucminas.matriculas.model.PeriodoMatricula;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface PeriodoRepository extends MongoRepository<PeriodoMatricula, String> {

    Optional<PeriodoMatricula> findBySemestre(String semestre);
}
