package com.ecommerce.pedidos.persistencia.entidade;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name="pedidos")
public class Pedido {
    public enum Situacao { RECEBIDO, EM_PREPARACAO, ENVIADO, ENTREGUE, CANCELADO }
    public enum Pagamento { PIX, CARTAO_CREDITO, BOLETO }
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false,unique=true,length=24) private String codigo;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="cliente_id",nullable=false,foreignKey=@ForeignKey(name="fk_pedido_cliente")) private Cliente cliente;
    @OneToMany(mappedBy="pedido",cascade=CascadeType.ALL,orphanRemoval=true) private List<ItemPedido> itens=new ArrayList<>();
    @Column(nullable=false,precision=10,scale=2) private BigDecimal subtotal;
    @Column(nullable=false,precision=10,scale=2) private BigDecimal frete;
    @Column(nullable=false,precision=10,scale=2) private BigDecimal total;
    @Enumerated(EnumType.STRING) @Column(name="forma_pagamento",nullable=false,length=24) private Pagamento formaPagamento;
    @Enumerated(EnumType.STRING) @Column(nullable=false,length=24) private Situacao situacao=Situacao.RECEBIDO;
    @Column(nullable=false,updatable=false) private Instant criadoEm;
    protected Pedido(){}
    public Pedido(String codigo,Cliente cliente,Pagamento pagamento,BigDecimal frete){this.codigo=codigo;this.cliente=cliente;this.formaPagamento=pagamento;this.frete=frete;this.subtotal=BigDecimal.ZERO;this.total=frete;}
    public void adicionarItem(ItemPedido item){itens.add(item);item.definirPedido(this);}
    public void fecharValores(){this.subtotal=itens.stream().map(ItemPedido::getSubtotal).reduce(BigDecimal.ZERO,BigDecimal::add);this.total=subtotal.add(frete);}
    @PrePersist void aoCriar(){if(criadoEm==null)criadoEm=Instant.now();}
    public Long getId(){return id;} public String getCodigo(){return codigo;} public Cliente getCliente(){return cliente;} public List<ItemPedido> getItens(){return itens;} public BigDecimal getSubtotal(){return subtotal;} public BigDecimal getFrete(){return frete;} public BigDecimal getTotal(){return total;} public Pagamento getFormaPagamento(){return formaPagamento;} public Situacao getSituacao(){return situacao;} public Instant getCriadoEm(){return criadoEm;}
}
