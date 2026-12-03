package br.pucminas.matriculas.service;

import br.pucminas.matriculas.dto.Respostas.LoginView;
import br.pucminas.matriculas.dto.Respostas.UsuarioView;
import br.pucminas.matriculas.exception.CredenciaisInvalidasException;
import br.pucminas.matriculas.model.Sessao;
import br.pucminas.matriculas.model.Usuario;
import br.pucminas.matriculas.repository.SessaoRepository;
import br.pucminas.matriculas.repository.UsuarioRepository;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AutenticacaoService {

    private static final Duration VALIDADE = Duration.ofHours(8);

    private final UsuarioRepository usuarios;
    private final SessaoRepository sessoes;
    private final PasswordEncoder codificador;
    private final SecureRandom aleatorio = new SecureRandom();

    public AutenticacaoService(UsuarioRepository usuarios, SessaoRepository sessoes, PasswordEncoder codificador) {
        this.usuarios = usuarios;
        this.sessoes = sessoes;
        this.codificador = codificador;
    }

    public LoginView login(String login, String senha) {
        // a mesma mensagem para usuário inexistente e senha errada, para não revelar quem existe
        Usuario usuario = usuarios.findByLogin(login.trim().toLowerCase())
                .filter(u -> senhaConfere(senha, u))
                .orElseThrow(() -> new CredenciaisInvalidasException("Usuário ou senha inválidos."));

        byte[] bytes = new byte[32];
        aleatorio.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        sessoes.save(new Sessao(token, usuario.getId(), Instant.now().plus(VALIDADE)));

        return new LoginView(token, UsuarioView.de(usuario));
    }

    private boolean senhaConfere(String senha, Usuario usuario) {
        // bcrypt só aceita até 72 bytes
        return senha.getBytes(java.nio.charset.StandardCharsets.UTF_8).length <= 72
                && codificador.matches(senha, usuario.getSenhaHash());
    }

    public Optional<Usuario> usuarioDoToken(String token) {
        return sessoes.findById(token)
                .filter(sessao -> !sessao.expirada(Instant.now()))
                .flatMap(sessao -> usuarios.findById(sessao.getUsuarioId()));
    }

    public void logout(String token) {
        sessoes.deleteById(token);
    }
}
