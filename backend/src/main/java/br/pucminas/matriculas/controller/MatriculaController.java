package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.dto.Requisicoes.InscricaoForm;
import br.pucminas.matriculas.dto.Respostas.PainelAlunoView;
import br.pucminas.matriculas.model.Usuario;
import br.pucminas.matriculas.service.MatriculaService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// o id do aluno vem do login, nunca da tela
@RestController
@RequestMapping("/api/aluno/matricula")
public class MatriculaController {

    private final MatriculaService service;

    public MatriculaController(MatriculaService service) {
        this.service = service;
    }

    @GetMapping
    public PainelAlunoView painel(@AuthenticationPrincipal Usuario usuario) {
        return service.painel(usuario.getId());
    }

    @PostMapping("/itens")
    public PainelAlunoView matricular(@AuthenticationPrincipal Usuario usuario,
            @Valid @RequestBody InscricaoForm form) {
        return service.matricular(usuario.getId(), form);
    }

    @DeleteMapping("/itens/{ofertaId}")
    public PainelAlunoView cancelar(@AuthenticationPrincipal Usuario usuario,
            @PathVariable("ofertaId") String ofertaId) {
        return service.cancelar(usuario.getId(), ofertaId);
    }
}
