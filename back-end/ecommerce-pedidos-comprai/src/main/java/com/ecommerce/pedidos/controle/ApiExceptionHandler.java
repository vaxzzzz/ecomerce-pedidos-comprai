
package com.ecommerce.pedidos.controle;

import com.ecommerce.pedidos.servico.RecursoNaoEncontradoException;
import jakarta.validation.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.List;
import java.util.Map;

@RestControllerAdvice
public class ApiExceptionHandler {

    private static final Logger log =
            LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    public ResponseEntity<?> naoEncontrado(RuntimeException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("erro", e.getMessage()));
    }

    @ExceptionHandler({
            IllegalArgumentException.class,
            IllegalStateException.class
    })
    public ResponseEntity<?> regra(RuntimeException e) {
        return ResponseEntity.badRequest()
                .body(Map.of("erro", e.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> validacao(MethodArgumentNotValidException e) {
        List<String> erros = e.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(x -> x.getField() + ": " + x.getDefaultMessage())
                .toList();

        return ResponseEntity.badRequest()
                .body(Map.of("erro", "Dados inválidos.", "detalhes", erros));
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<?> constraint(ConstraintViolationException e) {
        return ResponseEntity.badRequest()
                .body(Map.of("erro", "Parâmetro inválido.", "detalhes", e.getMessage()));
    }

    @ExceptionHandler({
            DataIntegrityViolationException.class,
            OptimisticLockingFailureException.class
    })
    public ResponseEntity<?> integridade(Exception e) {
        log.error("CONFLITO DE INTEGRIDADE OU CONCORRÊNCIA:", e);

        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("erro",
                        "Não foi possível concluir a operação por conflito de dados."));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> geral(Exception e) {
        log.error("ERRO INTERNO AO PROCESSAR A REQUISIÇÃO:", e);

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("erro",
                        "Ocorreu um erro interno. Consulte o log do servidor."));
    }
}
