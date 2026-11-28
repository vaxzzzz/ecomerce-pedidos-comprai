package com.ecommerce.pedidos;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Ponto de entrada da aplicação Spring Boot.
 *
 * Esta classe fica no pacote raiz para que o Spring encontre os componentes
 * localizados nos subpacotes de domínio, serviços e repositórios.
 */
@SpringBootApplication
public class EcommercePedidosCompraiApplication {

    public static void main(String[] args) {
        SpringApplication.run(EcommercePedidosCompraiApplication.class, args);
    }
}
