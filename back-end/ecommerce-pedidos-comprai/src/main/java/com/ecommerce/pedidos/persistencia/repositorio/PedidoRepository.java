package com.ecommerce.pedidos.persistencia.repositorio;
import com.ecommerce.pedidos.persistencia.entidade.Pedido;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface PedidoRepository extends JpaRepository<Pedido,Long>{
 @EntityGraph(attributePaths={"cliente","itens","itens.produto"}) List<Pedido> findAllByCliente_EmailIgnoreCaseOrderByCriadoEmDesc(String email);
 @EntityGraph(attributePaths={"cliente","itens","itens.produto"}) Optional<Pedido> findByCodigoAndCliente_EmailIgnoreCase(String codigo,String email);
}
