package br.pucminas.matriculas.dto;

import br.pucminas.matriculas.model.TipoEscolha;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.time.LocalDate;
import java.util.List;

// o que a tela envia para a api
public final class Requisicoes {

    private static final String FORMATO_SEMESTRE = "\\d{4}/[12]";

    private Requisicoes() {
    }

    public record Login(
            @NotBlank(message = "Informe o usuário.") String login,
            @NotBlank(message = "Informe a senha.") String senha) {
    }

    public record CursoForm(
            @NotBlank(message = "Informe o nome do curso.") String nome,
            @NotNull(message = "Informe o número de créditos.")
            @Min(value = 1, message = "O número de créditos deve ser maior que zero.") Integer numeroCreditos,
            @NotEmpty(message = "Escolha ao menos uma disciplina.") List<String> disciplinaIds) {
    }

    public record DisciplinaForm(
            @NotBlank(message = "Informe o código.") String codigo,
            @NotBlank(message = "Informe o nome da disciplina.") String nome) {
    }

    // na edição, senha em branco significa manter a atual
    public record ProfessorForm(
            @NotBlank(message = "Informe o nome.") String nome,
            @NotBlank(message = "Informe o usuário.") String login,
            String senha) {
    }

    public record AlunoForm(
            @NotBlank(message = "Informe o nome.") String nome,
            @NotBlank(message = "Informe o usuário.") String login,
            String senha,
            @NotBlank(message = "Informe o número de matrícula.") String numeroMatricula,
            @NotBlank(message = "Escolha o curso.") String cursoId) {
    }

    public record OfertaForm(
            @NotBlank(message = "Escolha a disciplina.") String disciplinaId,
            @NotBlank(message = "Escolha o professor de cada disciplina.") String professorId) {
    }

    public record CurriculoForm(
            @NotBlank(message = "Escolha o curso.") String cursoId,
            @NotBlank(message = "Informe o semestre.")
            @Pattern(regexp = FORMATO_SEMESTRE, message = "Use o formato 2027/1.") String semestre,
            @NotEmpty(message = "Escolha ao menos uma disciplina.") List<@Valid OfertaForm> ofertas) {
    }

    public record PeriodoForm(
            @NotBlank(message = "Informe o semestre.")
            @Pattern(regexp = FORMATO_SEMESTRE, message = "Use o formato 2027/1.") String semestre,
            @NotNull(message = "Informe a data de início.") LocalDate dataInicio,
            @NotNull(message = "Informe a data de fim.") LocalDate dataFim) {
    }

    public record InscricaoForm(
            @NotBlank(message = "Escolha a disciplina.") String ofertaId,
            @NotNull(message = "Informe se é obrigatória ou optativa.") TipoEscolha tipo) {
    }
}
