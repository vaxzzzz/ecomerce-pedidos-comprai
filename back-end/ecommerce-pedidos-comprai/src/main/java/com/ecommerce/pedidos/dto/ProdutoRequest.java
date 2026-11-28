package com.ecommerce.pedidos.dto;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
public record ProdutoRequest(@NotBlank @Size(max=40) String codigo,@NotBlank @Size(max=140) String nome,@NotBlank @Size(max=1200) String descricao,@NotNull @DecimalMin("0.01") @Digits(integer=8,fraction=2) BigDecimal preco,@DecimalMin("0.01") @Digits(integer=8,fraction=2) BigDecimal precoAnterior,@NotBlank @Size(max=70) String categoria,@Size(max=700) String imagemUrl,@NotNull @Min(0) Integer estoque,Boolean ativo){}
