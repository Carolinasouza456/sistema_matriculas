package br.pucminas.matriculas.security;

import br.pucminas.matriculas.service.AutenticacaoService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

// roda antes de cada requisição: lê o token e diz ao spring quem está logado
public class FiltroToken extends OncePerRequestFilter {

    private final AutenticacaoService autenticacao;

    public FiltroToken(AutenticacaoService autenticacao) {
        this.autenticacao = autenticacao;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest requisicao, HttpServletResponse resposta, FilterChain cadeia)
            throws ServletException, IOException {
        String cabecalho = requisicao.getHeader("Authorization");
        if (cabecalho != null && cabecalho.startsWith("Bearer ")) {
            autenticacao.usuarioDoToken(cabecalho.substring(7)).ifPresent(usuario -> {
                var papel = new SimpleGrantedAuthority("ROLE_" + usuario.getPerfil().name());
                SecurityContext contexto = SecurityContextHolder.createEmptyContext();
                contexto.setAuthentication(new UsernamePasswordAuthenticationToken(usuario, null, List.of(papel)));
                SecurityContextHolder.setContext(contexto);
            });
        }
        cadeia.doFilter(requisicao, resposta);
    }
}
