package com.ecommerce.pedidos.controle;
import com.ecommerce.pedidos.dto.*;
import com.ecommerce.pedidos.servico.CatalogoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/produtos")
public class ProdutoController {
 private final CatalogoService service;
 public ProdutoController(CatalogoService service){this.service=service;}
 @GetMapping public List<ProdutoResponse> listar(@RequestParam(required=false) String categoria,@RequestParam(required=false) String busca){return service.listar(categoria,busca);}
 @GetMapping("/{id}") public ProdutoResponse buscar(@PathVariable Long id){return service.buscar(id);}
 @PostMapping @ResponseStatus(HttpStatus.CREATED) public ProdutoResponse criar(@Valid @RequestBody ProdutoRequest r){return service.criar(r);}
 @PutMapping("/{id}") public ProdutoResponse atualizar(@PathVariable Long id,@Valid @RequestBody ProdutoRequest r){return service.atualizar(id,r);}
 @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void excluir(@PathVariable Long id){service.excluir(id);}
}
