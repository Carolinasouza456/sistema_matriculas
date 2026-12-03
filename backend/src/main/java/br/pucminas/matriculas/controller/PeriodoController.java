package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.dto.Requisicoes.PeriodoForm;
import br.pucminas.matriculas.dto.Respostas.PeriodoView;
import br.pucminas.matriculas.service.PeriodoService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/secretaria/periodos")
public class PeriodoController {

    private final PeriodoService service;

    public PeriodoController(PeriodoService service) {
        this.service = service;
    }

    @GetMapping
    public List<PeriodoView> listar() {
        return service.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PeriodoView criar(@Valid @RequestBody PeriodoForm form) {
        return service.criar(form);
    }

    // fim do período: ativa ou cancela as disciplinas
    @PostMapping("/{id}/encerrar")
    public PeriodoView encerrar(@PathVariable("id") String id) {
        return service.encerrar(id);
    }
}
