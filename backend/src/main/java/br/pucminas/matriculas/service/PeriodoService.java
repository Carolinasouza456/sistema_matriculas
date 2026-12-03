package br.pucminas.matriculas.service;

import br.pucminas.matriculas.dto.Requisicoes.PeriodoForm;
import br.pucminas.matriculas.dto.Respostas.PeriodoView;
import br.pucminas.matriculas.exception.NaoEncontradoException;
import br.pucminas.matriculas.exception.RegraNegocioException;
import br.pucminas.matriculas.model.Curriculo;
import br.pucminas.matriculas.model.Matricula;
import br.pucminas.matriculas.model.OfertaDisciplina;
import br.pucminas.matriculas.model.PeriodoMatricula;
import br.pucminas.matriculas.model.StatusOferta;
import br.pucminas.matriculas.repository.CurriculoRepository;
import br.pucminas.matriculas.repository.MatriculaRepository;
import br.pucminas.matriculas.repository.OfertaRepository;
import br.pucminas.matriculas.repository.PeriodoRepository;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
public class PeriodoService {

    private final PeriodoRepository periodos;
    private final CurriculoRepository curriculos;
    private final OfertaRepository ofertas;
    private final MatriculaRepository matriculas;
    private final UsuarioService usuarios;
    private final NotificadorCobranca notificador;

    public PeriodoService(PeriodoRepository periodos, CurriculoRepository curriculos, OfertaRepository ofertas,
            MatriculaRepository matriculas, UsuarioService usuarios, NotificadorCobranca notificador) {
        this.periodos = periodos;
        this.curriculos = curriculos;
        this.ofertas = ofertas;
        this.matriculas = matriculas;
        this.usuarios = usuarios;
        this.notificador = notificador;
    }

    public List<PeriodoView> listar() {
        return periodos.findAll().stream()
                .sorted(Comparator.comparing(PeriodoMatricula::getSemestre).reversed())
                .map(PeriodoView::de)
                .toList();
    }

    public PeriodoView criar(PeriodoForm form) {
        if (form.dataFim().isBefore(form.dataInicio())) {
            throw new RegraNegocioException("A data de fim não pode ser anterior à de início.");
        }
        if (form.dataFim().isBefore(LocalDate.now())) {
            throw new RegraNegocioException("A data de fim já passou.");
        }
        if (periodos.findBySemestre(form.semestre()).isPresent()) {
            throw new RegraNegocioException("Já existe um período para este semestre.");
        }
        if (periodos.findAll().stream().anyMatch(p -> !p.isEncerrado())) {
            throw new RegraNegocioException("Encerre o período atual antes de criar outro.");
        }
        PeriodoMatricula periodo = new PeriodoMatricula();
        periodo.setSemestre(form.semestre());
        periodo.setDataInicio(form.dataInicio());
        periodo.setDataFim(form.dataFim());
        return PeriodoView.de(periodos.save(periodo));
    }

    // o período em andamento ou, se não houver, o último encerrado
    public Optional<PeriodoMatricula> periodoAtual() {
        List<PeriodoMatricula> todos = periodos.findAll();
        return todos.stream()
                .filter(p -> !p.isEncerrado())
                .findFirst()
                .or(() -> todos.stream().max(Comparator.comparing(PeriodoMatricula::getSemestre)));
    }

    public PeriodoMatricula exigirPeriodoAberto() {
        return periodoAtual()
                .filter(p -> p.estaAberto(LocalDate.now()))
                .orElseThrow(() -> new RegraNegocioException("Não há período de matrículas aberto."));
    }

    public PeriodoView encerrar(String id) {
        PeriodoMatricula periodo = periodos.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Período não encontrado."));
        if (periodo.isEncerrado()) {
            throw new RegraNegocioException("Este período já foi encerrado.");
        }
        processarEncerramento(periodo);
        return PeriodoView.de(periodo);
    }

    // encerra sozinho o período cuja data final passou (confere a cada minuto)
    @Scheduled(initialDelay = 10_000, fixedDelay = 60_000)
    public void encerrarVencidos() {
        periodos.findAll().stream()
                .filter(p -> p.venceu(LocalDate.now()))
                .forEach(this::processarEncerramento);
    }

    private synchronized void processarEncerramento(PeriodoMatricula periodo) {
        // primeiro fecha o período, para ninguém se matricular durante o processamento
        periodo.encerrar();
        periodos.save(periodo);

        for (Curriculo curriculo : curriculos.findBySemestre(periodo.getSemestre())) {
            for (OfertaDisciplina oferta : ofertas.findByCurriculoId(curriculo.getId())) {
                oferta.encerrarInscricoes();
                ofertas.save(oferta);
                if (oferta.getStatus() == StatusOferta.CANCELADA) {
                    for (Matricula matricula : matriculas.findByItensOfertaId(oferta.getId())) {
                        matricula.marcarDisciplinaCancelada(oferta.getId());
                        matriculas.save(matricula);
                    }
                }
            }
        }

        // a cobrança recebe a lista final, sem as disciplinas canceladas
        for (Matricula matricula : matriculas.findBySemestre(periodo.getSemestre())) {
            notificador.notificar(usuarios.buscarAluno(matricula.getAlunoId()), matricula);
        }
    }
}
