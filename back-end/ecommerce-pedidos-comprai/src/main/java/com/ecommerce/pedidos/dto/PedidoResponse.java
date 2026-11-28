package com.ecommerce.pedidos.dto;
import com.ecommerce.pedidos.persistencia.entidade.Pedido;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
public record PedidoResponse(Long id,String codigo,String situacao,String formaPagamento,Instant criadoEm,BigDecimal subtotal,BigDecimal frete,BigDecimal total,ClienteResumo cliente,List<ItemResumo> itens){
 public record ClienteResumo(String nome,String email,String telefone,String cidade,String estado){}
 public record ItemResumo(Long produtoId,String nome,String imagemUrl,Integer quantidade,BigDecimal precoUnitario,BigDecimal subtotal){}
 public static PedidoResponse de(Pedido p){return new PedidoResponse(p.getId(),p.getCodigo(),p.getSituacao().name(),p.getFormaPagamento().name(),p.getCriadoEm(),p.getSubtotal(),p.getFrete(),p.getTotal(),new ClienteResumo(p.getCliente().getNome(),p.getCliente().getEmail(),p.getCliente().getTelefone(),p.getCliente().getCidade(),p.getCliente().getEstado()),p.getItens().stream().map(i->new ItemResumo(i.getProduto().getId(),i.getProduto().getNome(),i.getProduto().getImagemUrl(),i.getQuantidade(),i.getPrecoUnitario(),i.getSubtotal())).toList());}
}
