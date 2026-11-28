# Backend Comprai

O projeto Spring Boot está em `ecommerce-pedidos-comprai`.

- Java 17 / Spring Boot 3.5.16
- Spring Web, Spring Data JPA, Validation e MySQL Connector/J
- Entidades JPA em `persistencia/entidade`
- Repositórios em `persistencia/repositorio`
- Serviços em `servico`
- Controladores REST em `controle`

Consulte o README da raiz para preparar o banco, configurar `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` e iniciar a aplicação.

A fonte do schema é `src/main/resources/schema.sql`; `ddl-auto=validate` deve permanecer habilitado. Não use `ddl-auto=update`.
