package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.dto.Respostas.AlunoTurmaView;
import br.pucminas.matriculas.dto.Respostas.TurmaView;
import br.pucminas.matriculas.model.Usuario;
import br.pucminas.matriculas.service.TurmaService;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/professor/turmas")
public class TurmaController {

    private final TurmaService service;

    public TurmaController(TurmaService service) {
        this.service = service;
    }

    @GetMapping
    public List<TurmaView> turmas(@AuthenticationPrincipal Usuario usuario) {
        return service.listarTurmas(usuario.getId());
    }

    @GetMapping("/{ofertaId}/alunos")
    public List<AlunoTurmaView> alunos(@AuthenticationPrincipal Usuario usuario,
            @PathVariable("ofertaId") String ofertaId) {
        return service.listarAlunos(usuario.getId(), ofertaId);
    }
}
