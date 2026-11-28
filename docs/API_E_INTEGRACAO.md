# API Comprai — contratos e integração

Base local: `http://localhost:8080/api`

## Produto

`GET /produtos` retorna produtos ativos com `id`, `codigo`, `nome`, `descricao`, `preco`, `precoAnterior`, `categoria`, `imagemUrl`, `estoque` e `ativo`.

Filtros opcionais: `categoria` e `busca`.

## Pedido

`POST /pedidos` recebe:

- `cliente`: nome, email, telefone, documento, cep, rua, numero, bairro, cidade e estado.
- `formaPagamento`: `PIX`, `CARTAO_CREDITO` ou `BOLETO`.
- `itens`: lista de `produtoId` e `quantidade`.

O preço enviado pelo navegador não é aceito como fonte de verdade. O backend consulta o preço atual de cada produto, verifica o estoque, calcula subtotal/frete/total e reduz estoque dentro de uma transação.

A resposta inclui código do pedido, situação, valores, cliente resumido e itens com preço praticado.

## Histórico

`GET /pedidos?email=...` lista somente pedidos associados ao e-mail informado. `GET /pedidos/{codigo}?email=...` detalha um pedido após conferir o e-mail associado.

## CORS

Por padrão, a API permite chamadas do frontend local em `http://localhost:3000` e `http://127.0.0.1:3000`. Em outro domínio, ajuste `CorsConfig` para a origem exata do ambiente.

## Pagamentos

A API armazena a modalidade escolhida. Não armazena número de cartão, CVV ou credenciais bancárias e não confirma liquidação financeira. Para cobrar de verdade, integrar um PSP/gateway com criação de cobrança, idempotência, confirmação por webhook e tratamento de estorno.
