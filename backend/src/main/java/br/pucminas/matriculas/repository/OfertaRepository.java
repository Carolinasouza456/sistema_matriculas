package br.pucminas.matriculas.repository;

import br.pucminas.matriculas.model.OfertaDisciplina;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.data.mongodb.repository.Update;

public interface OfertaRepository extends MongoRepository<OfertaDisciplina, String> {

    List<OfertaDisciplina> findByCurriculoId(String curriculoId);

    List<OfertaDisciplina> findByProfessorId(String professorId);

    List<OfertaDisciplina> findByDisciplinaId(String disciplinaId);

    // atômico: o banco só soma se ainda houver vaga, mesmo com vários alunos ao mesmo tempo
    @Query("{ '_id': ?0, 'status': 'ABERTA', 'totalInscritos': { '$lt': ?1 } }")
    @Update("{ '$inc': { 'totalInscritos': 1 } }")
    long ocuparVaga(String ofertaId, int maximo);

    @Query("{ '_id': ?0, 'totalInscritos': { '$gt': 0 } }")
    @Update("{ '$inc': { 'totalInscritos': -1 } }")
    long liberarVaga(String ofertaId);
}
