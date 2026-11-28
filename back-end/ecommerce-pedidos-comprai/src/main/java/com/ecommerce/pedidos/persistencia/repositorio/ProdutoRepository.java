package com.ecommerce.pedidos.persistencia.repositorio;
import com.ecommerce.pedidos.persistencia.entidade.Produto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface ProdutoRepository extends JpaRepository<Produto,Long>{
 List<Produto> findByAtivoTrueOrderByIdAsc();
 List<Produto> findByAtivoTrueAndCategoriaIgnoreCaseOrderByNomeAsc(String categoria);
 boolean existsByCodigo(String codigo);
}
