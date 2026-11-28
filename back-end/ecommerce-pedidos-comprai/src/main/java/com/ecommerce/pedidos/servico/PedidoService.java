package com.ecommerce.pedidos.servico;

import com.ecommerce.pedidos.dto.PedidoRequest;
import com.ecommerce.pedidos.dto.PedidoResponse;
import com.ecommerce.pedidos.persistencia.entidade.*;
import com.ecommerce.pedidos.persistencia.repositorio.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class PedidoService {
 private final PedidoRepository pedidos; private final ProdutoRepository produtos; private final ClienteRepository clientes;
 public PedidoService(PedidoRepository pedidos,ProdutoRepository produtos,ClienteRepository clientes){this.pedidos=pedidos;this.produtos=produtos;this.clientes=clientes;}
 @Transactional public PedidoResponse criar(PedidoRequest r){
  var c=r.cliente();
  Cliente cliente=clientes.findByEmailIgnoreCase(c.email()).orElseGet(()->clientes.save(new Cliente(c.nome().trim(),c.email().trim().toLowerCase(),c.telefone(),c.documento(),c.cep(),c.rua(),c.numero(),c.bairro(),c.cidade(),c.estado().toUpperCase())));
  Pedido.Pagamento pagamento=Pedido.Pagamento.valueOf(r.formaPagamento().name());
  BigDecimal subtotalPrevisto=BigDecimal.ZERO;
  for(PedidoRequest.ItemRequest item:r.itens()){
   Produto produto=produtos.findById(item.produtoId()).orElseThrow(()->new RecursoNaoEncontradoException("Um dos produtos não foi encontrado."));
   if(!produto.getAtivo() || produto.getEstoque()<item.quantidade()) throw new IllegalStateException("Estoque insuficiente para "+produto.getNome()+". Disponível: "+produto.getEstoque()+".");
   subtotalPrevisto=subtotalPrevisto.add(produto.getPreco().multiply(BigDecimal.valueOf(item.quantidade())));
  }
  BigDecimal frete=subtotalPrevisto.compareTo(new BigDecimal("299.00"))>=0?BigDecimal.ZERO:new BigDecimal("14.90");
  Pedido pedido=new Pedido("CP-"+UUID.randomUUID().toString().substring(0,8).toUpperCase(),cliente,pagamento,frete);
  for(PedidoRequest.ItemRequest item:r.itens()){
   Produto produto=produtos.findById(item.produtoId()).orElseThrow(()->new RecursoNaoEncontradoException("Um dos produtos não foi encontrado."));
   produto.baixarEstoque(item.quantidade());
   pedido.adicionarItem(new ItemPedido(produto,item.quantidade()));
  }
  pedido.fecharValores();
  return PedidoResponse.de(pedidos.save(pedido));
 }
 @Transactional(readOnly=true) public List<PedidoResponse> listar(String email){return pedidos.findAllByCliente_EmailIgnoreCaseOrderByCriadoEmDesc(email).stream().map(PedidoResponse::de).toList();}
 @Transactional(readOnly=true) public PedidoResponse buscar(String codigo,String email){return PedidoResponse.de(pedidos.findByCodigoAndCliente_EmailIgnoreCase(codigo,email).orElseThrow(()->new RecursoNaoEncontradoException("Pedido não encontrado.")));}
}
