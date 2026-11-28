package com.ecommerce.pedidos.controle;
import com.ecommerce.pedidos.dto.*;
import com.ecommerce.pedidos.servico.PedidoService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @Validated @RequestMapping("/api/pedidos")
public class PedidoController {
 private final PedidoService service;
 public PedidoController(PedidoService service){this.service=service;}
 @PostMapping @ResponseStatus(HttpStatus.CREATED) public PedidoResponse criar(@Valid @RequestBody PedidoRequest r){return service.criar(r);}
 @GetMapping public List<PedidoResponse> listar(@RequestParam("email") @NotBlank @Email String email){return service.listar(email);}
 @GetMapping("/{codigo}") public PedidoResponse buscar(@PathVariable String codigo,@RequestParam("email") @NotBlank @Email String email){return service.buscar(codigo,email);}
}
