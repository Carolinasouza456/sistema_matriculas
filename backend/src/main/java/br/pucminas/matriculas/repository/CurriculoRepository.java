package br.pucminas.matriculas.repository;

import br.pucminas.matriculas.model.Curriculo;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CurriculoRepository extends MongoRepository<Curriculo, String> {

    List<Curriculo> findBySemestre(String semestre);

    List<Curriculo> findByCursoId(String cursoId);

    Optional<Curriculo> findByCursoIdAndSemestre(String cursoId, String semestre);
}
