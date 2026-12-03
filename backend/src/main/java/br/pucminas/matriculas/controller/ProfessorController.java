package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.dto.Requisicoes.ProfessorForm;
import br.pucminas.matriculas.dto.Respostas.ProfessorView;
import br.pucminas.matriculas.service.UsuarioService;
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
@RequestMapping("/api/secretaria/professores")
public class ProfessorController {

    private final UsuarioService service;

    public ProfessorController(UsuarioService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProfessorView> listar() {
        return service.listarProfessores();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProfessorView criar(@Valid @RequestBody ProfessorForm form) {
        return service.salvarProfessor(null, form);
    }

    @PutMapping("/{id}")
    public ProfessorView editar(@PathVariable("id") String id, @Valid @RequestBody ProfessorForm form) {
        return service.salvarProfessor(id, form);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable("id") String id) {
        service.excluirProfessor(id);
    }
}
