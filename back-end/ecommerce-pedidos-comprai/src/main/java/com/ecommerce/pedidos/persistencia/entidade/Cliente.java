package com.ecommerce.pedidos.persistencia.entidade;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name="clientes", uniqueConstraints={@UniqueConstraint(name="uk_cliente_email", columnNames="email"), @UniqueConstraint(name="uk_cliente_documento", columnNames="documento")})
public class Cliente {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false,length=140) private String nome;
    @Column(nullable=false,length=160,unique=true) private String email;
    @Column(nullable=false,length=20) private String telefone;
    @Column(nullable=false,length=14,unique=true) private String documento;
    @Column(nullable=false,length=9) private String cep;
    @Column(nullable=false,length=160) private String rua;
    @Column(nullable=false,length=20) private String numero;
    @Column(nullable=false,length=100) private String bairro;
    @Column(nullable=false,length=100) private String cidade;
    @Column(nullable=false,length=2) private String estado;
    @Column(nullable=false,updatable=false) private Instant criadoEm;
    protected Cliente(){}
    public Cliente(String nome,String email,String telefone,String documento,String cep,String rua,String numero,String bairro,String cidade,String estado){this.nome=nome;this.email=email;this.telefone=telefone;this.documento=documento;this.cep=cep;this.rua=rua;this.numero=numero;this.bairro=bairro;this.cidade=cidade;this.estado=estado;}
    @PrePersist void aoCriar(){if(criadoEm==null)criadoEm=Instant.now();}
    public Long getId(){return id;} public String getNome(){return nome;} public String getEmail(){return email;} public String getTelefone(){return telefone;} public String getDocumento(){return documento;} public String getCep(){return cep;} public String getRua(){return rua;} public String getNumero(){return numero;} public String getBairro(){return bairro;} public String getCidade(){return cidade;} public String getEstado(){return estado;} public Instant getCriadoEm(){return criadoEm;}
}
