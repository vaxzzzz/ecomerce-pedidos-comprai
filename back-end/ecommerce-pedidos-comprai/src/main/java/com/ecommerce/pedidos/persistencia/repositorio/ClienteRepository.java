package com.ecommerce.pedidos.persistencia.repositorio;
import com.ecommerce.pedidos.persistencia.entidade.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
public interface ClienteRepository extends JpaRepository<Cliente,Long>{ Optional<Cliente> findByEmailIgnoreCase(String email); boolean existsByEmailIgnoreCase(String email); boolean existsByDocumento(String documento); }
