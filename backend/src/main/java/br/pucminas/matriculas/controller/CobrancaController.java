package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.model.NotificacaoCobranca;
import br.pucminas.matriculas.repository.CobrancaRepository;
import java.util.Comparator;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// permite conferir o que foi enviado ao sistema de cobranças
@RestController
@RequestMapping("/api/secretaria/cobrancas")
public class CobrancaController {

    private final CobrancaRepository cobrancas;

    public CobrancaController(CobrancaRepository cobrancas) {
        this.cobrancas = cobrancas;
    }

    @GetMapping
    public List<NotificacaoCobranca> listar() {
        return cobrancas.findAll().stream()
                .sorted(Comparator.comparing(NotificacaoCobranca::getNotificadoEm).reversed())
                .toList();
    }
}
