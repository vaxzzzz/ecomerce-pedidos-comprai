# Checklist — Aula 14 e preparação da Aula 15

Legenda: **Implementado no código**, **Pendente de validação no ambiente** ou **Pendente de integração externa**.

## Aula 14 — Spring Boot e JPA

- [x] Projeto Maven com Spring Boot 3.5.16 e Java 17.
- [x] Dependências Web, Data JPA, Validation e MySQL.
- [x] Classe de inicialização no pacote raiz.
- [x] Configuração do banco por variáveis de ambiente.
- [x] `ddl-auto=validate`; não utilizar `update`.
- [x] `schema.sql` como fonte de verdade do schema.
- [x] Entidades Produto, Cliente, Pedido e ItemPedido.
- [x] Valores monetários em BigDecimal / DECIMAL(10,2) na persistência.
- [x] Relacionamentos ManyToOne / OneToMany definidos.
- [x] Cascade e orphanRemoval no ciclo de vida dos itens do pedido.
- [x] Enums persistidos como texto.
- [x] Repositórios estendem JpaRepository.
- [x] Serviços anotados com @Service.
- [x] Injeção por construtor.
- [x] Transações declarativas; consultas marcadas readOnly.
- [x] DTOs e validação de entrada para a API.
- [ ] Executar `mvn test` e registrar resultado.
- [ ] Inicializar com MySQL real e confirmar `ddl-auto=validate` sem erro.
- [ ] Fazer teste completo de pedido e conferir linhas no banco.
- [ ] Conferir rollback de estoque quando qualquer item falhar.
- [ ] Revisar o SQL gerado no ambiente.

## Aula 15 — REST e CI/CD

- [x] GET catálogo de produtos.
- [x] POST pedido com resposta HTTP 201.
- [x] GET histórico filtrado pelo e-mail do cliente.
- [x] GET detalhe de pedido com validação por e-mail.
- [x] POST/PUT/DELETE lógico de produto.
- [x] Códigos HTTP e mensagens de erro centralizados.
- [x] CORS local para React em localhost:3000.
- [x] Frontend consome API em vez de catálogo hardcoded.
- [x] Checkout registra pedido no backend e baixa estoque.
- [ ] Autenticação/autorização para operações administrativas e histórico.
- [ ] Integração com gateway real e webhooks de pagamento.
- [ ] Testes automatizados de contrato e integração REST.
- [ ] Pipeline CI/CD (build, testes e deploy).
- [ ] Configurar secrets no provedor de CI/deploy.
- [ ] HTTPS, política de privacidade e proteção de dados antes de produção.

## Critérios de aceite para demonstração local

1. MySQL está ativo e banco `comprai` foi criado.
2. Backend sobe e `GET /api/health` responde `UP`.
3. `GET /api/produtos` retorna catálogo persistido.
4. Frontend carrega catálogo da API.
5. Checkout envia cliente, itens e modalidade de pagamento.
6. Pedido aparece no histórico ao consultar pelo mesmo e-mail.
7. Estoque é reduzido no MySQL e não fica negativo.

> A lista marca o que está implementado no código; os itens de validação manual não devem ser considerados aprovados antes de serem executados no ambiente da equipe.
