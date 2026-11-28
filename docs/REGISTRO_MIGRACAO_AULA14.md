# Registro de Migração para Spring Boot — Comprai

## 1. Identificação

- Projeto: E-commerce Comprai
- Base utilizada: versão com frontend React
- Backend: Java 17, Maven, Spring Boot 3.5.16
- Banco: MySQL
- Escopo: migração para Spring Boot e evolução para API REST integrada ao frontend

## 2. Situação anterior observada

Na versão inspecionada, havia modelos de domínio Java e a dependência Spring Boot já estava no `pom.xml`, mas não foram encontrados repositórios Spring Data, serviços de aplicação ou controladores REST. O frontend apresentava catálogo de demonstração e gravava carrinho e histórico no `localStorage`; não enviava pedidos ao banco.

| Indicador solicitado no roteiro | Resultado |
|---|---|
| Linhas de DAO antes da migração | Não aplicável: não foi localizada camada DAO na versão inspecionada |
| Linhas de conexão JDBC | Não aplicável: não foi localizada implementação de conexão JDBC no backend inspecionado |
| Ocorrências de SQLException | Não foram localizadas nas fontes inspecionadas |
| Aberturas/fechamentos de conexão | Não mensurados: não havia fábrica de conexão/DAO identificada |
| Regras de negócio dentro de DAO | Não aplicável: camada DAO não localizada |

Os itens acima descrevem a inspeção realizada; não representam uma medição histórica de versões anteriores do repositório.

## 3. Entidades e decisões de mapeamento

| Conceito | Persistência | Decisão |
|---|---|---|
| Produto | `Produto` | PK identity; código único; preço `BigDecimal` / `DECIMAL(10,2)`; estoque não negativo; exclusão lógica por `ativo` |
| Cliente | `Cliente` | PK identity; e-mail e documento únicos; endereço como colunas da entidade |
| Pedido | `Pedido` | PK identity; código público único; enum de situação e pagamento como `STRING`; totalizadores `DECIMAL(10,2)` |
| ItemPedido | `ItemPedido` | FK para pedido e produto; preço unitário congelado no momento da compra; subtotal em `DECIMAL(10,2)` |

O modelo original de domínio da disciplina foi preservado no pacote `modelo`. As entidades de persistência ficam isoladas em `persistencia.entidade`, evitando misturar os objetos de exercício com o mapeamento JPA.

## 4. Relacionamentos e carregamento

- `Pedido -> Cliente`: `ManyToOne`, sem cascade, preservando o cliente independente do ciclo de vida do pedido.
- `Pedido -> ItemPedido`: `OneToMany(mappedBy="pedido")`, `CascadeType.ALL` e `orphanRemoval=true`.
- `ItemPedido -> Produto`: `ManyToOne`, sem cascade; o produto não deve ser apagado quando um pedido é removido.
- Relacionamentos `ManyToOne` são lazy.
- O histórico usa `@EntityGraph` para carregar explicitamente cliente, itens e produto dos itens, reduzindo o risco de N+1 na resposta REST.

## 5. Repositórios

Foram criados `ProdutoRepository`, `ClienteRepository` e `PedidoRepository`, todos estendendo `JpaRepository`. Não há SQL manual em serviços. As consultas do histórico são derivadas pelo Spring Data e usam `@EntityGraph` para o fetch necessário.

## 6. Serviços e transações

| Operação | Serviço | Transação |
|---|---|---|
| Listar/detalhar catálogo | `CatalogoService` | `@Transactional(readOnly=true)` |
| Criar/atualizar/desativar produto | `CatalogoService` | `@Transactional` |
| Criar pedido, validar estoque e baixar estoque | `PedidoService` | `@Transactional` |
| Listar/detalhar histórico do cliente | `PedidoService` | `@Transactional(readOnly=true)` |

As dependências são recebidas por construtor. Não há injeção em campo. A criação do pedido, persistência dos itens e baixa de estoque participam da mesma transação; uma falha deve provocar rollback.

## 7. Regressão e schema

- O domínio original foi mantido no pacote `modelo` para preservar exercícios e validações anteriores.
- A camada JPA utiliza `BigDecimal` para valores monetários, evitando `double`/`FLOAT` na persistência.
- `schema.sql` define tabelas, chaves, restrições e índices.
- `data.sql` insere o catálogo inicial de forma idempotente por código.
- `spring.jpa.hibernate.ddl-auto=validate`: o Hibernate valida o schema, sem executar `update`.
- `spring.jpa.show-sql=true` e SQL formatado durante desenvolvimento.
- Os testes automatizados e a inicialização com MySQL real ainda precisam ser executados no ambiente do projeto; não há resultado de execução registrado neste documento.

## 8. Resultado e ganhos

- Backend separado em controladores, DTOs, serviços, entidades e repositórios.
- API REST integrada ao catálogo, checkout e histórico do React.
- Pedidos e estoque persistidos no MySQL.
- Valores monetários persistidos em decimal exato.
- Carrinho local preservado entre sessões; pedidos deixaram de ser armazenados apenas no navegador.

## 9. Pontos pendentes / Aula 15 e evolução

- Executar `mvn test` e `npm run build` em ambiente com as ferramentas e dependências disponíveis.
- Executar testes de integração com MySQL e validar o rollback em falha de estoque.
- Configurar autenticação/autorização e proteger operações administrativas e dados pessoais.
- Integrar gateway real para Pix/cartão/boleto; o projeto atual registra somente a modalidade escolhida.
- Adicionar pipeline CI/CD e gestão de secrets no ambiente de deploy.
- Implementar status de envio/entrega e integração logística, caso façam parte do escopo da equipe.
