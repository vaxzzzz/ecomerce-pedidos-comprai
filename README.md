# Comprai — E-commerce integrado

Projeto acadêmico de e-commerce com frontend React e backend Java 17 / Spring Boot 3.5.16 / MySQL.

## Estrutura

```text
comprai/
├── back-end/ecommerce-pedidos-comprai/
│   ├── src/main/java/com/ecommerce/pedidos/
│   │   ├── controle/                 # Controladores REST e tratamento HTTP
│   │   ├── dto/                      # Contratos de entrada e saída da API
│   │   ├── persistencia/entidade/    # Entidades JPA
│   │   ├── persistencia/repositorio/ # Spring Data JpaRepository
│   │   └── servico/                  # Regras de negócio e transações
│   └── src/main/resources/
│       ├── application.properties
│       ├── schema.sql
│       └── data.sql
└── front-end/ecommerce-comprai/
    └── src/                          # Aplicação React responsiva
```

## Requisitos

- JDK 17 ou superior
- Maven 3.8+
- MySQL 8+
- Node.js 18+ e npm

## 1. Preparar o MySQL

Crie o banco (o usuário configurado precisa ter permissão para criar tabelas):

```sql
CREATE DATABASE comprai CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

A aplicação executa `schema.sql` para criar as tabelas e `data.sql` para inserir um catálogo inicial sem duplicar os códigos já existentes. O Hibernate está em `ddl-auto=validate`: ele valida o mapeamento e não altera o schema.

## 2. Executar o backend

No terminal, entre em `back-end/ecommerce-pedidos-comprai`.

PowerShell:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/comprai?serverTimezone=UTC"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "SUA_SENHA"
mvn spring-boot:run
```

Linux / macOS:

```bash
export DB_URL="jdbc:mysql://localhost:3306/comprai?serverTimezone=UTC"
export DB_USERNAME="root"
export DB_PASSWORD="SUA_SENHA"
mvn spring-boot:run
```

A API fica em `http://localhost:8080`. Verifique `GET http://localhost:8080/api/health`.

> Para facilitar o primeiro uso local, `application.properties` possui defaults para banco `comprai`, usuário `root` e senha vazia. Sobrescreva-os com variáveis de ambiente. Nunca versione senhas reais.

## 3. Executar o frontend

Em outro terminal:

```bash
cd front-end/ecommerce-comprai
npm install
```

Copie `.env.example` para `.env` se a API não estiver em `http://localhost:8080/api` e ajuste `REACT_APP_API_URL`.

```bash
npm start
```

A loja abre em `http://localhost:3000`.

## API REST

| Método | Endpoint | Finalidade |
|---|---|---|
| GET | `/api/health` | Estado da API |
| GET | `/api/produtos` | Lista produtos ativos |
| GET | `/api/produtos?categoria=Casa` | Filtra por categoria |
| GET | `/api/produtos?busca=fone` | Busca por nome, descrição ou categoria |
| GET | `/api/produtos/{id}` | Detalha um produto |
| POST | `/api/produtos` | Cadastra produto |
| PUT | `/api/produtos/{id}` | Atualiza produto |
| DELETE | `/api/produtos/{id}` | Desativa produto (exclusão lógica) |
| POST | `/api/pedidos` | Registra pedido e baixa estoque em transação |
| GET | `/api/pedidos?email=cliente@email.com` | Histórico do cliente por e-mail |
| GET | `/api/pedidos/{codigo}?email=cliente@email.com` | Detalha pedido do cliente |

### Exemplo de criação de pedido

```json
{
  "cliente": {
    "nome": "Ana Souza",
    "email": "ana@example.com",
    "telefone": "16999990000",
    "documento": "12345678901",
    "cep": "13560000",
    "rua": "Rua das Flores",
    "numero": "100",
    "bairro": "Centro",
    "cidade": "São Carlos",
    "estado": "SP"
  },
  "formaPagamento": "PIX",
  "itens": [
    { "produtoId": 1, "quantidade": 2 }
  ]
}
```

Formas aceitas: `PIX`, `CARTAO_CREDITO` e `BOLETO`. O checkout salva a modalidade escolhida, o cliente, os itens, os valores e a baixa do estoque na mesma transação. O frete segue a regra exibida no frontend: grátis a partir de R$ 299,00; abaixo disso, R$ 14,90.

## Decisões técnicas

- Entidades persistidas: `Produto`, `Cliente`, `Pedido` e `ItemPedido`.
- Valores monetários persistidos em `DECIMAL(10,2)` / `BigDecimal`.
- `Pedido -> Cliente`: `ManyToOne`, sem cascade.
- `Pedido -> ItemPedido`: `OneToMany`, `CascadeType.ALL` e `orphanRemoval=true`.
- Repositórios estendem `JpaRepository`; consultas de histórico usam `@EntityGraph` para carregar cliente, itens e produtos sem depender de Open Session in View.
- Regras de criação do pedido, cálculo de frete e baixa de estoque ficam no serviço com `@Transactional`.
- O carrinho permanece no `localStorage`; catálogo, clientes e pedidos são obtidos/persistidos pela API.
- O histórico solicita o e-mail usado no checkout para filtrar os pedidos.

## Limites antes de publicar em produção

Este é um projeto acadêmico funcional para desenvolvimento local. A seleção de Pix/cartão/boleto ainda não captura nem confirma dinheiro: é necessário integrar um PSP/gateway e implementar callbacks/webhooks. Também é necessário adicionar autenticação/autorização administrativa para proteger os endpoints de escrita de produtos, autorização de acesso ao histórico, proteção contra abuso, HTTPS, política de privacidade e testes de integração em ambiente MySQL. Não use dados reais de cartão nesta versão.

## Documentação de migração

- `docs/REGISTRO_MIGRACAO_AULA14.md`
- `docs/CHECKLIST_AULA14_AULA15.md`
- `docs/API_E_INTEGRACAO.md`
