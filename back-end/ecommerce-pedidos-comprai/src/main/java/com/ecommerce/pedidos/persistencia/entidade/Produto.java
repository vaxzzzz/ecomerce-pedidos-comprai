package com.ecommerce.pedidos.persistencia.entidade;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "produtos", uniqueConstraints = @UniqueConstraint(name = "uk_produto_codigo", columnNames = "codigo"))
public class Produto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 40, unique = true)
    private String codigo;
    @Column(nullable = false, length = 140)
    private String nome;
    @Column(nullable = false, length = 1200)
    private String descricao;
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal preco;
    @Column(name = "preco_anterior", precision = 10, scale = 2)
    private BigDecimal precoAnterior;
    @Column(nullable = false, length = 70)
    private String categoria;
    @Column(name = "imagem_url", length = 700)
    private String imagemUrl;
    @Column(nullable = false)
    private Integer estoque;
    @Column(nullable = false)
    private Boolean ativo = true;
    @Column(nullable = false, updatable = false)
    private Instant criadoEm;
    @Version private Long versao;

    protected Produto() {}
    public Produto(String codigo, String nome, String descricao, BigDecimal preco, BigDecimal precoAnterior, String categoria, String imagemUrl, Integer estoque) {
        this.codigo = codigo; this.nome = nome; this.descricao = descricao; this.preco = preco;
        this.precoAnterior = precoAnterior; this.categoria = categoria; this.imagemUrl = imagemUrl; this.estoque = estoque; this.ativo = true;
    }
    @PrePersist void aoCriar() { if (criadoEm == null) criadoEm = Instant.now(); }
    public void atualizar(String nome, String descricao, BigDecimal preco, BigDecimal precoAnterior, String categoria, String imagemUrl, Integer estoque, Boolean ativo) {
        this.nome=nome; this.descricao=descricao; this.preco=preco; this.precoAnterior=precoAnterior;
        this.categoria=categoria; this.imagemUrl=imagemUrl; this.estoque=estoque; this.ativo=ativo;
    }
    public void baixarEstoque(int quantidade) { if (quantidade <= 0) throw new IllegalArgumentException("A quantidade deve ser maior que zero."); if (!ativo || estoque < quantidade) throw new IllegalStateException("Estoque insuficiente para " + nome + ". Disponível: " + estoque + "."); estoque -= quantidade; }
    public Long getId(){return id;} public String getCodigo(){return codigo;} public String getNome(){return nome;} public String getDescricao(){return descricao;} public BigDecimal getPreco(){return preco;} public BigDecimal getPrecoAnterior(){return precoAnterior;} public String getCategoria(){return categoria;} public String getImagemUrl(){return imagemUrl;} public Integer getEstoque(){return estoque;} public Boolean getAtivo(){return ativo;} public Instant getCriadoEm(){return criadoEm;}
}
