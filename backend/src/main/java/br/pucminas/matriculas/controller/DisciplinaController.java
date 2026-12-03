package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.dto.Requisicoes.DisciplinaForm;
import br.pucminas.matriculas.model.Disciplina;
import br.pucminas.matriculas.service.DisciplinaService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/secretaria/disciplinas")
public class DisciplinaController {

    private final DisciplinaService service;

    public DisciplinaController(DisciplinaService service) {
        this.service = service;
    }

    @GetMapping
    public List<Disciplina> listar() {
        return service.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Disciplina criar(@Valid @RequestBody DisciplinaForm form) {
        return service.salvar(null, form);
    }

    @PutMapping("/{id}")
    public Disciplina editar(@PathVariable("id") String id, @Valid @RequestBody DisciplinaForm form) {
        return service.salvar(id, form);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable("id") String id) {
        service.excluir(id);
    }
}
