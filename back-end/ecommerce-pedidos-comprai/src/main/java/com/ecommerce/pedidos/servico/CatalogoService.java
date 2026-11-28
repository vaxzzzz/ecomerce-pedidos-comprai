package com.ecommerce.pedidos.servico;

import com.ecommerce.pedidos.dto.ProdutoRequest;
import com.ecommerce.pedidos.dto.ProdutoResponse;
import com.ecommerce.pedidos.persistencia.entidade.Produto;
import com.ecommerce.pedidos.persistencia.repositorio.ProdutoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class CatalogoService {
 private final ProdutoRepository produtos;
 public CatalogoService(ProdutoRepository produtos){this.produtos=produtos;}
 @Transactional(readOnly=true) public List<ProdutoResponse> listar(String categoria,String busca){
  List<Produto> lista=produtos.findByAtivoTrueOrderByIdAsc();
  return lista.stream().filter(p->categoria==null||categoria.isBlank()||p.getCategoria().equalsIgnoreCase(categoria))
   .filter(p->busca==null||busca.isBlank()||(p.getNome()+" "+p.getDescricao()+" "+p.getCategoria()).toLowerCase().contains(busca.toLowerCase()))
   .map(ProdutoResponse::de).toList();
 }
 @Transactional(readOnly=true) public ProdutoResponse buscar(Long id){return ProdutoResponse.de(produtos.findById(id).orElseThrow(()->new RecursoNaoEncontradoException("Produto não encontrado.")));}
 @Transactional public ProdutoResponse criar(ProdutoRequest r){if(produtos.existsByCodigo(r.codigo()))throw new IllegalArgumentException("Já existe um produto com esse código.");return ProdutoResponse.de(produtos.save(new Produto(r.codigo(),r.nome(),r.descricao(),r.preco(),r.precoAnterior(),r.categoria(),r.imagemUrl(),r.estoque())));}
 @Transactional public ProdutoResponse atualizar(Long id,ProdutoRequest r){Produto p=produtos.findById(id).orElseThrow(()->new RecursoNaoEncontradoException("Produto não encontrado."));p.atualizar(r.nome(),r.descricao(),r.preco(),r.precoAnterior(),r.categoria(),r.imagemUrl(),r.estoque(),r.ativo()==null?p.getAtivo():r.ativo());return ProdutoResponse.de(p);}
 @Transactional public void excluir(Long id){Produto p=produtos.findById(id).orElseThrow(()->new RecursoNaoEncontradoException("Produto não encontrado."));p.atualizar(p.getNome(),p.getDescricao(),p.getPreco(),p.getPrecoAnterior(),p.getCategoria(),p.getImagemUrl(),p.getEstoque(),false);}
}
