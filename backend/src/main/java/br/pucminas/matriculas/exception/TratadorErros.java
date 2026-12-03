package br.pucminas.matriculas.exception;

import br.pucminas.matriculas.dto.Respostas.Mensagem;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

// transforma exceções em respostas { "mensagem": "..." } que a tela consegue mostrar
@RestControllerAdvice
public class TratadorErros {

    @ExceptionHandler(RegraNegocioException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public Mensagem regraNegocio(RegraNegocioException erro) {
        return new Mensagem(erro.getMessage());
    }

    @ExceptionHandler(NaoEncontradoException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public Mensagem naoEncontrado(NaoEncontradoException erro) {
        return new Mensagem(erro.getMessage());
    }

    @ExceptionHandler(AcessoNegadoException.class)
    @ResponseStatus(HttpStatus.FORBIDDEN)
    public Mensagem acessoNegado(AcessoNegadoException erro) {
        return new Mensagem(erro.getMessage());
    }

    @ExceptionHandler(CredenciaisInvalidasException.class)
    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    public Mensagem credenciaisInvalidas(CredenciaisInvalidasException erro) {
        return new Mensagem(erro.getMessage());
    }

    @ExceptionHandler({OptimisticLockingFailureException.class, DuplicateKeyException.class})
    @ResponseStatus(HttpStatus.CONFLICT)
    public Mensagem conflito(Exception erro) {
        return new Mensagem("Esse registro já existe ou foi alterado ao mesmo tempo. Atualize a página e tente de novo.");
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Mensagem validacao(MethodArgumentNotValidException erro) {
        String mensagem = erro.getBindingResult().getFieldErrors().stream()
                .map(campo -> campo.getDefaultMessage())
                .findFirst()
                .orElse("Dados inválidos.");
        return new Mensagem(mensagem);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Mensagem corpoInvalido(HttpMessageNotReadableException erro) {
        return new Mensagem("Dados inválidos.");
    }
}
