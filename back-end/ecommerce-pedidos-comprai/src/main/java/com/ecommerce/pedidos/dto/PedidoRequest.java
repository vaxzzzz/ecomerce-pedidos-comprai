package com.ecommerce.pedidos.dto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
public record PedidoRequest(@Valid @NotNull ClienteRequest cliente,@NotNull PedidoPagamento formaPagamento,@NotEmpty List<@Valid ItemRequest> itens){
 public enum PedidoPagamento { PIX, CARTAO_CREDITO, BOLETO }
 public record ItemRequest(@NotNull @Positive Long produtoId,@NotNull @Min(1) Integer quantidade){}
 public record ClienteRequest(@NotBlank @Size(max=140) String nome,@NotBlank @Email @Size(max=160) String email,@NotBlank @Size(max=20) String telefone,@NotBlank @Pattern(regexp="[0-9]{11,14}") String documento,@NotBlank @Pattern(regexp="[0-9]{8}") String cep,@NotBlank @Size(max=160) String rua,@NotBlank @Size(max=20) String numero,@NotBlank @Size(max=100) String bairro,@NotBlank @Size(max=100) String cidade,@NotBlank @Pattern(regexp="[A-Za-z]{2}") String estado){}
}
