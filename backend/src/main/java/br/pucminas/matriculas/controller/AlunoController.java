package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.dto.Requisicoes.AlunoForm;
import br.pucminas.matriculas.dto.Respostas.AlunoView;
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
@RequestMapping("/api/secretaria/alunos")
public class AlunoController {

    private final UsuarioService service;

    public AlunoController(UsuarioService service) {
        this.service = service;
    }

    @GetMapping
    public List<AlunoView> listar() {
        return service.listarAlunos();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AlunoView criar(@Valid @RequestBody AlunoForm form) {
        return service.salvarAluno(null, form);
    }

    @PutMapping("/{id}")
    public AlunoView editar(@PathVariable("id") String id, @Valid @RequestBody AlunoForm form) {
        return service.salvarAluno(id, form);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable("id") String id) {
        service.excluirAluno(id);
    }
}
