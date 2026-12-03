package br.pucminas.matriculas.service;

import br.pucminas.matriculas.dto.Requisicoes.DisciplinaForm;
import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.exception.RegraNegocioException;
import br.pucminas.matriculas.model.Disciplina;
import br.pucminas.matriculas.repository.CursoRepository;
import br.pucminas.matriculas.repository.DisciplinaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class DisciplinaService {

    private final DisciplinaRepository disciplinas;
    private final CursoRepository cursos;
    private final OfertaRepository ofertas;

    public DisciplinaService(DisciplinaRepository disciplinas, CursoRepository cursos, OfertaRepository ofertas) {
        this.disciplinas = disciplinas;
        this.cursos = cursos;
        this.ofertas = ofertas;
    }

    public List<Disciplina> listar() {
        return disciplinas.findAll().stream()
                .sorted(Comparator.comparing(Disciplina::getCodigo))
                .toList();
    }

    public Disciplina salvar(String id, DisciplinaForm form) {
        Disciplina disciplina = id == null ? new Disciplina() : buscar(id);
        String codigo = form.codigo().trim().toUpperCase();
        disciplinas.findByCodigo(codigo)
                .filter(outra -> !outra.getId().equals(id))
                .ifPresent(outra -> {
                    throw new RegraNegocioException("Já existe uma disciplina com este código.");
                });
        disciplina.setCodigo(codigo);
        disciplina.setNome(form.nome().trim());
        return disciplinas.save(disciplina);
    }

    public void excluir(String id) {
        Disciplina disciplina = buscar(id);
        boolean emCurso = cursos.findAll().stream().anyMatch(curso -> curso.getDisciplinaIds().contains(id));
        if (emCurso || !ofertas.findByDisciplinaId(id).isEmpty()) {
            throw new RegraNegocioException("Esta disciplina está em um curso ou currículo e não pode ser excluída.");
        }
        disciplinas.delete(disciplina);
    }

    public Disciplina buscar(String id) {
        return disciplinas.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Disciplina não encontrada."));
    }
}
