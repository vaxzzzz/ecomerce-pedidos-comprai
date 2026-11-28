package com.ecommerce.pedidos.dto;
import com.ecommerce.pedidos.persistencia.entidade.Produto;
import java.math.BigDecimal;
public record ProdutoResponse(Long id,String codigo,String nome,String descricao,BigDecimal preco,BigDecimal precoAnterior,String categoria,String imagemUrl,Integer estoque,Boolean ativo){
 public static ProdutoResponse de(Produto p){return new ProdutoResponse(p.getId(),p.getCodigo(),p.getNome(),p.getDescricao(),p.getPreco(),p.getPrecoAnterior(),p.getCategoria(),p.getImagemUrl(),p.getEstoque(),p.getAtivo());}
}
