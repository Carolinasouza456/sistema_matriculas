package br.pucminas.matriculas.model;

import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

// criada no login; o token identifica o usuário nas próximas requisições
@Document("sessoes")
public class Sessao {

    @Id
    private String token;
    private String usuarioId;
    private Instant expiraEm;

    public Sessao() {
    }

    public Sessao(String token, String usuarioId, Instant expiraEm) {
        this.token = token;
        this.usuarioId = usuarioId;
        this.expiraEm = expiraEm;
    }

    public boolean expirada(Instant agora) {
        return agora.isAfter(expiraEm);
    }

    public String getToken() {
        return token;
    }

    public String getUsuarioId() {
        return usuarioId;
    }
}
