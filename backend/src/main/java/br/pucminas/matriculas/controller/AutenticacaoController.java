package br.pucminas.matriculas.controller;

import br.pucminas.matriculas.dto.Requisicoes.Login;
import br.pucminas.matriculas.dto.Respostas.LoginView;
import br.pucminas.matriculas.dto.Respostas.UsuarioView;
import br.pucminas.matriculas.model.Usuario;
import br.pucminas.matriculas.service.AutenticacaoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AutenticacaoController {

    private final AutenticacaoService autenticacao;

    public AutenticacaoController(AutenticacaoService autenticacao) {
        this.autenticacao = autenticacao;
    }

    @PostMapping("/login")
    public LoginView login(@Valid @RequestBody Login form) {
        return autenticacao.login(form.login(), form.senha());
    }

    @GetMapping("/eu")
    public UsuarioView eu(@AuthenticationPrincipal Usuario usuario) {
        return UsuarioView.de(usuario);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(@RequestHeader("Authorization") String cabecalho) {
        autenticacao.logout(cabecalho.replace("Bearer ", ""));
    }
}
