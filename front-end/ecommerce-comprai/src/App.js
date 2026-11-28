
import React, { useEffect, useMemo, useState } from 'react';
import './App.css';

const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:8080/api').replace(/\/$/, '');

const money = (value) =>
  Number(value || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

const readCart = () => {
  try {
    return JSON.parse(localStorage.getItem('comprai-cart') || '[]').map((item) => ({
      ...item,
      nome: item.nome || item.name,
      preco: item.preco ?? item.price,
      estoque: item.estoque ?? item.stock ?? 0,
      categoria: item.categoria || item.category || '',
      imagemUrl: item.imagemUrl || item.image || '',
      quantidade: item.quantidade ?? item.quantity ?? 1,
      ativo: item.ativo ?? true,
    }));
  } catch {
    return [];
  }
};

const categories = ['Todos', 'Eletrônicos', 'Acessórios', 'Casa'];

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(readCart);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todos');
  const [sort, setSort] = useState('featured');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersEmail, setOrdersEmail] = useState(
    () => localStorage.getItem('comprai-email') || ''
  );
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [customerErrors, setCustomerErrors] = useState({});
  const [checkoutError, setCheckoutError] = useState('');
  const [toast, setToast] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);
  const [payment, setPayment] = useState('PIX');

  const [customer, setCustomer] = useState({
    nome: '',
    email: '',
    telefone: '',
    documento: '',
    cep: '',
    rua: '',
    numero: '',
    bairro: '',
    cidade: '',
    estado: '',
  });

  useEffect(() => {
    carregarProdutos();
  }, []);

  useEffect(() => {
    localStorage.setItem('comprai-cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (!toast) return undefined;

    const timer = setTimeout(() => setToast(''), 2800);

    return () => clearTimeout(timer);
  }, [toast]);

  // Comunicação com a API.
  // Preserva o status HTTP e o código de erro enviado pelo backend.
  async function request(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    const payload =
      response.status === 204
        ? null
        : await response.json().catch(() => null);

    if (!response.ok) {
      const error = new Error(
        payload?.erro ||
        payload?.message ||
        'Não foi possível concluir a solicitação.'
      );

      error.status = response.status;
      error.code = payload?.codigo;
      error.payload = payload;

      throw error;
    }

    return payload;
  }

  async function carregarProdutos() {
    setLoading(true);
    setApiError('');

    try {
      const catalogo = await request('/produtos');

      setProducts(catalogo);

      setCart((current) =>
        current
          .map((item) => {
            const atualizado = catalogo.find((p) => p.id === item.id);

            return atualizado
              ? {
                  ...atualizado,
                  quantidade: Math.min(
                    item.quantidade,
                    atualizado.estoque
                  ),
                }
              : null;
          })
          .filter((item) => item && item.estoque > 0)
      );
    } catch (error) {
      setApiError(
        `${error.message} Verifique se a API e o MySQL estão em execução.`
      );
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    let items = products.filter(
      (p) =>
        (category === 'Todos' || p.categoria === category) &&
        `${p.nome} ${p.descricao} ${p.categoria}`
          .toLowerCase()
          .includes(query.toLowerCase())
    );

    if (sort === 'price-low') {
      items = [...items].sort(
        (a, b) => Number(a.preco) - Number(b.preco)
      );
    }

    if (sort === 'price-high') {
      items = [...items].sort(
        (a, b) => Number(b.preco) - Number(a.preco)
      );
    }

    if (sort === 'name') {
      items = [...items].sort(
        (a, b) => a.nome.localeCompare(b.nome, 'pt-BR')
      );
    }

    return items;
  }, [products, category, query, sort]);

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantidade,
    0
  );

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.preco) * item.quantidade,
    0
  );

  const shipping =
    subtotal === 0 || subtotal >= 299 ? 0 : 14.90;

  const total = subtotal + shipping;

  function addToCart(product) {
    if (!product.ativo || product.estoque < 1) {
      setToast('Produto indisponível no momento.');
      return;
    }

    setCart((current) => {
      const found = current.find(
        (item) => item.id === product.id
      );

      if (found) {
        return current.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantidade: Math.min(
                  item.quantidade + 1,
                  product.estoque
                ),
              }
            : item
        );
      }

      return [...current, { ...product, quantidade: 1 }];
    });

    setToast(`${product.nome} adicionado à sacola.`);
  }

  function changeQuantity(id, delta) {
    setCart((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              quantidade: Math.max(
                1,
                Math.min(
                  item.estoque,
                  item.quantidade + delta
                )
              ),
            }
          : item
      )
    );
  }

  function removeItem(id) {
    setCart((current) =>
      current.filter((item) => item.id !== id)
    );
  }

  function validateCustomer() {
    const errors = {};

    const nome = customer.nome.trim();
    const email = customer.email.trim();
    const telefone = customer.telefone.trim();
    const documento = customer.documento.replace(/\D/g, '');
    const cep = customer.cep.replace(/\D/g, '');
    const rua = customer.rua.trim();
    const numero = customer.numero.trim();
    const bairro = customer.bairro.trim();
    const cidade = customer.cidade.trim();
    const estado = customer.estado.trim();

    if (!nome) {
      errors.nome = 'Informe seu nome completo.';
    } else if (nome.length > 140) {
      errors.nome = 'O nome deve ter no máximo 140 caracteres.';
    }

    if (!email) {
      errors.email = 'Informe seu e-mail.';
    } else if (
      email.length > 160 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      errors.email = 'Informe um e-mail válido com até 160 caracteres.';
    }

    if (!telefone) {
      errors.telefone = 'Informe seu telefone com DDD.';
    } else if (telefone.length > 20) {
      errors.telefone = 'O telefone deve ter no máximo 20 caracteres.';
    }

    if (!documento) {
      errors.documento = 'Informe seu CPF ou CNPJ.';
    } else if (!/^\d{11,14}$/.test(documento)) {
      errors.documento =
        'Digite somente os números do CPF (11) ou CNPJ (14).';
    }

    if (!cep) {
      errors.cep = 'Informe seu CEP.';
    } else if (!/^\d{8}$/.test(cep)) {
      errors.cep = 'O CEP deve conter exatamente 8 números.';
    }

    if (!rua) {
      errors.rua = 'Informe o nome da rua ou avenida.';
    } else if (rua.length > 160) {
      errors.rua = 'A rua deve ter no máximo 160 caracteres.';
    }

    if (!numero) {
      errors.numero = 'Informe o número do endereço.';
    } else if (numero.length > 20) {
      errors.numero = 'O número deve ter no máximo 20 caracteres.';
    }

    if (!bairro) {
      errors.bairro = 'Informe o bairro.';
    } else if (bairro.length > 100) {
      errors.bairro = 'O bairro deve ter no máximo 100 caracteres.';
    }

    if (!cidade) {
      errors.cidade = 'Informe a cidade.';
    } else if (cidade.length > 100) {
      errors.cidade = 'A cidade deve ter no máximo 100 caracteres.';
    }

    if (!estado) {
      errors.estado = 'Informe a sigla do estado.';
    } else if (!/^[A-Za-z]{2}$/.test(estado)) {
      errors.estado =
        'Digite a sigla do estado com 2 letras, por exemplo: SP.';
    }

    setCustomerErrors(errors);

    return Object.keys(errors).length === 0;
  }

  async function finishOrder(event) {
    event.preventDefault();

    if (!cart.length) return;

    if (!validateCustomer()) {
      setCheckoutError(
        'Revise os campos destacados abaixo antes de confirmar o pedido.'
      );
      return;
    }

    setCheckoutError('');
    setSubmitting(true);

    try {
      const payload = {
        cliente: {
          ...customer,
          estado: customer.estado.toUpperCase(),
          documento: customer.documento.replace(/\D/g, ''),
          cep: customer.cep.replace(/\D/g, ''),
        },

        formaPagamento: payment,

        itens: cart.map((item) => ({
          produtoId: item.id,
          quantidade: item.quantidade,
        })),
      };

      const order = await request('/pedidos', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      localStorage.setItem('comprai-email', customer.email);
      setOrdersEmail(customer.email);

      setCompletedOrder(order);
      setCart([]);
      setCheckoutOpen(false);
      setCartOpen(false);
      setOrdersOpen(false);

      setCustomerErrors({});
      setCheckoutError('');

      await carregarProdutos();

    } catch (error) {

      // TRATAMENTO ESPECÍFICO PARA CPF/CNPJ JÁ CADASTRADO.
      // O backend deve enviar o código CPF_JA_CADASTRADO.
      const documentoDuplicado =
        error.code === 'CPF_JA_CADASTRADO' ||
        (
          error.status === 409 &&
          /cpf|documento/i.test(error.message)
        );

      if (documentoDuplicado) {
        const mensagemDocumento =
          'Este CPF/CNPJ já está cadastrado. Confira o documento informado ou utilize outro CPF/CNPJ para continuar.';

        setCustomerErrors((current) => ({
          ...current,
          documento: mensagemDocumento,
        }));

        setCheckoutError(
          'Não foi possível concluir o pedido porque o documento informado já está cadastrado. Verifique o CPF/CNPJ ou informe outro documento.'
        );

        setToast(
          'Documento já cadastrado. Confira ou informe outro documento.'
        );

      } else if (error.status === 409) {

        // Outros conflitos não devem ser confundidos com CPF duplicado.
        setCheckoutError(
          error.message ||
          'O pedido não pôde ser concluído por um conflito de dados. Confira as informações e tente novamente.'
        );

        setToast('Conflito ao registrar o pedido.');

      } else {

        // Demais erros da API.
        setCheckoutError(
          `A API recusou o pedido. Confira os dados informados e tente novamente. Detalhes: ${error.message}`
        );

        setToast(
          'Não foi possível registrar o pedido. Confira os dados do formulário.'
        );
      }

    } finally {
      setSubmitting(false);
    }
  }

  async function carregarPedidos(email) {
    if (!email.trim()) {
      setToast('Informe o e-mail usado na compra.');
      return;
    }

    setOrdersLoading(true);

    try {
      setOrders(
        await request(
          `/pedidos?email=${encodeURIComponent(email.trim())}`
        )
      );

      localStorage.setItem('comprai-email', email.trim());

    } catch (error) {
      setToast(error.message);

    } finally {
      setOrdersLoading(false);
    }
  }

  function abrirPedidos() {
    setOrdersOpen(true);

    const savedEmail =
      localStorage.getItem('comprai-email') || '';

    if (savedEmail) {
      setOrdersEmail(savedEmail);
      carregarPedidos(savedEmail);
    } else {
      setOrders([]);
    }
  }

  const updateCustomer = (field) => (event) => {
    const value = event.target.value;

    setCustomer((current) => ({
      ...current,
      [field]: value,
    }));

    setCustomerErrors((current) => {
      if (!current[field]) return current;

      const next = { ...current };
      delete next[field];

      return next;
    });

    setCheckoutError('');
  };

  return (
    <div className="app-shell">

      <div className="announcement">
        <span>✦</span> Frete grátis em compras acima de R$ 299
        <span className="announcement-dot">·</span>
        Curadoria feita para você
      </div>

      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Comprai início">
          <span className="brand-mark">c</span>
          <span>compra<span className="brand-accent">i</span></span>
        </a>

        <label className="search-box">
          <span>⌕</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="O que você está procurando?"
            aria-label="Buscar produtos"
          />
          <kbd>⌘ K</kbd>
        </label>

        <nav className="top-actions">
          <button className="text-action" onClick={abrirPedidos}>
            <span>▤</span>
            <small>Meus pedidos</small>
          </button>

          <button
            className="cart-action"
            onClick={() => setCartOpen(true)}
            aria-label="Abrir sacola"
          >
            <span>♧</span>
            <small>Sacola</small>
            {cartCount > 0 && <b>{cartCount}</b>}
          </button>
        </nav>
      </header>

      <main id="inicio">

        <section className="hero wrap">
          <div className="hero-copy">
            <span className="eyebrow">
              <i/> SUA LOJA, SEU JEITO
            </span>

            <h1>
              Encontre o que<br/>
              faz <em>parte de você.</em>
            </h1>

            <p>
              Produtos selecionados para deixar sua rotina mais leve,
              bonita e prática.
            </p>

            <a className="primary-btn" href="#produtos">
              Explorar produtos <span>→</span>
            </a>

            <div className="hero-proof">
              <div className="proof-avatars">
                <span>J</span>
                <span>M</span>
                <span>A</span>
              </div>

              <div>
                <strong>Uma experiência simples</strong>
                <small>Do primeiro clique até seu pedido</small>
              </div>
            </div>
          </div>

          <div className="hero-art">
            <div className="hero-orbit orbit-one"/>
            <div className="hero-orbit orbit-two"/>

            <div className="hero-product-card">
              <div className="hero-product-image">
                <img
                  src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85"
                  alt="Fone de ouvido"
                />
              </div>

              <div>
                <small>CURADORIA COMPRAI</small>
                <strong>Detalhes que fazem diferença</strong>
                <span>Encontre seu próximo favorito</span>
              </div>

              <b>✦</b>
            </div>

            <div className="floating-note note-top">
              ✦ <span>Novidades para descobrir</span>
            </div>

            <div className="floating-note note-bottom">
              <span className="note-icon">✓</span>
              <span>
                <strong>Pedido acompanhado</strong>
                <small>Histórico direto na loja</small>
              </span>
            </div>
          </div>
        </section>

        <section className="benefits wrap">
          <div>
            <span>↗</span>
            <p>
              <strong>Entrega para todo o Brasil</strong>
              <small>Frete calculado no pedido</small>
            </p>
          </div>

          <div>
            <span>▣</span>
            <p>
              <strong>Checkout integrado</strong>
              <small>Pedido registrado no sistema</small>
            </p>
          </div>

          <div>
            <span>↺</span>
            <p>
              <strong>Histórico de pedidos</strong>
              <small>Acompanhe suas compras</small>
            </p>
          </div>

          <div>
            <span>♡</span>
            <p>
              <strong>Feito para você</strong>
              <small>Seleção com cuidado</small>
            </p>
          </div>
        </section>

        <section className="products-section wrap" id="produtos">

          <div className="section-heading">
            <div>
              <span className="eyebrow">CURADORIA COMPRAI</span>
              <h2>Escolhas que <em>inspiram.</em></h2>
              <p>Descubra seus próximos favoritos.</p>
            </div>

            <label className="sort-select">
              Ordenar por
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="featured">Destaques</option>
                <option value="price-low">Menor preço</option>
                <option value="price-high">Maior preço</option>
                <option value="name">Nome</option>
              </select>
            </label>
          </div>

          <div className="category-tabs">
            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? 'active' : ''}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {apiError && (
            <div className="api-alert">
              <strong>Não foi possível carregar o catálogo</strong>
              <span>{apiError}</span>
              <button onClick={carregarProdutos}>
                Tentar novamente
              </button>
            </div>
          )}

          {loading ? (
            <div className="empty-state">
              <span className="loader"/>
              <strong>Preparando a vitrine...</strong>
              <p>Buscando os produtos do catálogo.</p>
            </div>
          ) : filtered.length ? (
            <div className="product-grid">
              {filtered.map((p) => (
                <article className="product-card" key={p.id}>

                  <div className="product-photo">
                    <img
                      src={
                        p.imagemUrl ||
                        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80'
                      }
                      alt={p.nome}
                      onError={(e) => {
                        e.currentTarget.src =
                          'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=80';
                      }}
                    />

                    {p.precoAnterior &&
                      Number(p.precoAnterior) > Number(p.preco) && (
                        <span className="product-badge">Oferta</span>
                      )}

                    <button
                      className="quick-add"
                      onClick={() => addToCart(p)}
                      disabled={!p.ativo || p.estoque < 1}
                      aria-label={`Adicionar ${p.nome}`}
                    >
                      +
                    </button>
                  </div>

                  <div className="product-info">
                    <span className="product-category">
                      {p.categoria}
                    </span>

                    <h3>{p.nome}</h3>

                    <p className="product-description">
                      {p.descricao}
                    </p>

                    <div className="stock-line">
                      {p.estoque > 0
                        ? `${p.estoque} disponíveis`
                        : 'Esgotado'}
                    </div>

                    <div className="price-line">
                      <strong>{money(p.preco)}</strong>

                      {p.precoAnterior &&
                        Number(p.precoAnterior) > Number(p.preco) && (
                          <del>{money(p.precoAnterior)}</del>
                        )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span>⌕</span>
              <strong>Nenhum produto encontrado</strong>
              <p>
                Tente outra busca ou selecione uma categoria diferente.
              </p>

              <button
                onClick={() => {
                  setQuery('');
                  setCategory('Todos');
                }}
              >
                Limpar filtros
              </button>
            </div>
          )}

          <div className="catalog-footnote">
            Preços e disponibilidade consultados diretamente no catálogo da Comprai.
          </div>
        </section>

        <section className="newsletter wrap">
          <div>
            <span className="eyebrow">FIQUE POR DENTRO</span>
            <h2>
              Boas escolhas começam<br/>
              com uma boa descoberta.
            </h2>
            <p>
              Explore a vitrine e encontre algo novo para sua rotina.
            </p>
          </div>

          <a href="#produtos" className="primary-btn">
            Ver produtos <span>→</span>
          </a>
        </section>

      </main>

      <footer className="site-footer">
        <div className="footer-inner wrap">
          <div>
            <a className="brand footer-brand" href="#inicio">
              <span className="brand-mark">c</span>
              <span>compra<span className="brand-accent">i</span></span>
            </a>
            <p>
              Uma seleção de produtos para viver melhor cada detalhe.
            </p>
          </div>

          <div>
            <strong>Explore</strong>
            <a href="#produtos">Todos os produtos</a>
            <a
              href="#produtos"
              onClick={() => setCategory('Eletrônicos')}
            >
              Eletrônicos
            </a>
            <a
              href="#produtos"
              onClick={() => setCategory('Casa')}
            >
              Casa
            </a>
          </div>

          <div>
            <strong>Atendimento</strong>
            <button onClick={abrirPedidos}>Meus pedidos</button>
            <a href="mailto:atendimento@comprai.com.br">
              Fale com a Comprai
            </a>
          </div>
        </div>

        <div className="footer-bottom wrap">
          <span>
            © {new Date().getFullYear()} Comprai. Projeto acadêmico.
          </span>
          <span>Feito com cuidado, do catálogo ao pedido.</span>
        </div>
      </footer>

      {cartOpen && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setCartOpen(false);
          }}
        >
          <aside className="drawer">

            <div className="drawer-head">
              <div>
                <span className="eyebrow">SUA SELEÇÃO</span>
                <h2>
                  Sacola <small>({cartCount})</small>
                </h2>
              </div>

              <button
                className="close-btn"
                onClick={() => setCartOpen(false)}
                aria-label="Fechar"
              >
                ×
              </button>
            </div>

            {cart.length ? (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <img src={item.imagemUrl} alt={item.nome}/>

                      <div className="cart-item-info">
                        <span>{item.categoria}</span>
                        <strong>{item.nome}</strong>
                        <b>{money(item.preco)}</b>

                        <div className="quantity">
                          <button
                            onClick={() => changeQuantity(item.id, -1)}
                            aria-label="Diminuir"
                          >
                            −
                          </button>

                          <span>{item.quantidade}</span>

                          <button
                            onClick={() => changeQuantity(item.id, 1)}
                            disabled={item.quantidade >= item.estoque}
                            aria-label="Aumentar"
                          >
                            +
                          </button>

                          <button
                            className="remove-item"
                            onClick={() => removeItem(item.id)}
                          >
                            Remover
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="drawer-summary">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <b>{money(subtotal)}</b>
                  </div>

                  <div className="summary-row">
                    <span>Entrega</span>
                    <b>
                      {shipping === 0 ? 'Grátis' : money(shipping)}
                    </b>
                  </div>

                  <div className="summary-total">
                    <span>Total</span>
                    <strong>{money(total)}</strong>
                  </div>

                  <button
                    className="primary-btn full-btn"
                    onClick={() => {
                      setCartOpen(false);
                      setCheckoutOpen(true);
                    }}
                  >
                    Continuar para entrega <span>→</span>
                  </button>

                  <small className="shipping-hint">
                    {subtotal >= 299
                      ? 'Você ganhou frete grátis!'
                      : `Faltam ${money(Math.max(0, 299 - subtotal))} para ganhar frete grátis.`}
                  </small>
                </div>
              </>
            ) : (
              <div className="empty-state cart-empty">
                <span>♧</span>
                <strong>Sua sacola está vazia</strong>
                <p>Adicione produtos para continuar.</p>

                <button
                  className="primary-btn"
                  onClick={() => setCartOpen(false)}
                >
                  Explorar produtos
                </button>
              </div>
            )}

          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div className="overlay checkout-overlay">
          <section className="checkout-modal">

            <div className="drawer-head">
              <div>
                <span className="eyebrow">FALTA POUCO</span>
                <h2>Finalizar pedido</h2>
              </div>

              <button
                className="close-btn"
                onClick={() => setCheckoutOpen(false)}
              >
                ×
              </button>
            </div>

            <form className="checkout-form" onSubmit={finishOrder}>

              <div className="checkout-fields">

                <h3>Seus dados</h3>

                <div className="form-grid">

                  <label>
                    Nome completo
                    <input
                      required
                      maxLength="140"
                      value={customer.nome}
                      onChange={updateCustomer('nome')}
                      placeholder="Como podemos te chamar?"
                    />
                    {customerErrors.nome && (
                      <small style={{ color: '#b42318', display: 'block', marginTop: '4px' }}>
                        {customerErrors.nome}
                      </small>
                    )}
                  </label>

                  <label>
                    E-mail
                    <input
                      type="email"
                      required
                      maxLength="160"
                      value={customer.email}
                      onChange={updateCustomer('email')}
                      placeholder="voce@email.com"
                    />
                    {customerErrors.email && (
                      <small style={{ color: '#b42318', display: 'block', marginTop: '4px' }}>
                        {customerErrors.email}
                      </small>
                    )}
                  </label>

                  <label>
                    Telefone
                    <input
                      required
                      maxLength="20"
                      value={customer.telefone}
                      onChange={updateCustomer('telefone')}
                      placeholder="(00) 00000-0000"
                    />
                    {customerErrors.telefone && (
                      <small style={{ color: '#b42318', display: 'block', marginTop: '4px' }}>
                        {customerErrors.telefone}
                      </small>
                    )}
                  </label>

                  <label>
                    CPF / CNPJ
                    <input
                      required
                      maxLength="18"
                      value={customer.documento}
                      onChange={updateCustomer('documento')}
                      placeholder="Somente números"
                      aria-invalid={Boolean(customerErrors.documento)}
                    />
                    {customerErrors.documento && (
                      <small
                        role="alert"
                        style={{
                          color: '#b42318',
                          display: 'block',
                          marginTop: '4px',
                        }}
                      >
                        {customerErrors.documento}
                      </small>
                    )}
                  </label>

                  <label>
                    CEP
                    <input
                      required
                      maxLength="9"
                      value={customer.cep}
                      onChange={updateCustomer('cep')}
                      placeholder="00000-000"
                    />
                    {customerErrors.cep && (
                      <small style={{ color: '#b42318', display: 'block', marginTop: '4px' }}>
                        {customerErrors.cep}
                      </small>
                    )}
                  </label>

                  <label>
                    Estado
                    <input
                      required
                      minLength="2"
                      maxLength="2"
                      value={customer.estado}
                      onChange={updateCustomer('estado')}
                      placeholder="SP"
                    />
                    {customerErrors.estado && (
                      <small style={{ color: '#b42318', display: 'block', marginTop: '4px' }}>
                        {customerErrors.estado}
                      </small>
                    )}
                  </label>

                  <label className="wide">
                    Rua / Avenida
                    <input
                      required
                      maxLength="160"
                      value={customer.rua}
                      onChange={updateCustomer('rua')}
                      placeholder="Nome da rua"
                    />
                    {customerErrors.rua && (
                      <small style={{ color: '#b42318', display: 'block', marginTop: '4px' }}>
                        {customerErrors.rua}
                      </small>
                    )}
                  </label>

                  <label>
                    Número
                    <input
                      required
                      maxLength="20"
                      value={customer.numero}
                      onChange={updateCustomer('numero')}
                      placeholder="Nº"
                    />
                    {customerErrors.numero && (
                      <small style={{ color: '#b42318', display: 'block', marginTop: '4px' }}>
                        {customerErrors.numero}
                      </small>
                    )}
                  </label>

                  <label>
                    Bairro
                    <input
                      required
                      maxLength="100"
                      value={customer.bairro}
                      onChange={updateCustomer('bairro')}
                      placeholder="Bairro"
                    />
                    {customerErrors.bairro && (
                      <small style={{ color: '#b42318', display: 'block', marginTop: '4px' }}>
                        {customerErrors.bairro}
                      </small>
                    )}
                  </label>

                  <label className="wide">
                    Cidade
                    <input
                      required
                      maxLength="100"
                      value={customer.cidade}
                      onChange={updateCustomer('cidade')}
                      placeholder="Sua cidade"
                    />
                    {customerErrors.cidade && (
                      <small style={{ color: '#b42318', display: 'block', marginTop: '4px' }}>
                        {customerErrors.cidade}
                      </small>
                    )}
                  </label>

                </div>

                {checkoutError && (
                  <div
                    role="alert"
                    style={{
                      color: '#b42318',
                      background: '#fff1f0',
                      border: '1px solid #fecdca',
                      borderRadius: '8px',
                      padding: '12px',
                      marginTop: '12px',
                    }}
                  >
                    {checkoutError}
                  </div>
                )}

                <h3>Forma de pagamento</h3>

                <div className="payment-options">
                  {[
                    {
                      id: 'PIX',
                      label: 'Pix',
                      icon: '◇',
                      detail: 'Pagamento selecionado no pedido',
                    },
                    {
                      id: 'CARTAO_CREDITO',
                      label: 'Cartão de crédito',
                      icon: '▣',
                      detail: 'Sem captura de dados do cartão',
                    },
                    {
                      id: 'BOLETO',
                      label: 'Boleto',
                      icon: '▤',
                      detail: 'Registro da modalidade no pedido',
                    },
                  ].map((method) => (
                    <button
                      type="button"
                      className={payment === method.id ? 'selected' : ''}
                      key={method.id}
                      onClick={() => setPayment(method.id)}
                    >
                      <span>{method.icon}</span>
                      <b>{method.label}</b>
                      {payment === method.id && <i>✓</i>}
                    </button>
                  ))}
                </div>

                <p className="demo-note">
                  A loja registra a modalidade escolhida. A cobrança
                  financeira ainda depende da integração com um provedor
                  de pagamentos.
                </p>

              </div>

              <aside className="order-summary">

                <h3>Resumo do pedido</h3>

                {cart.map((item) => (
                  <div className="mini-item" key={item.id}>
                    <span>
                      {item.quantidade}× {item.nome}
                    </span>
                    <strong>
                      {money(Number(item.preco) * item.quantidade)}
                    </strong>
                  </div>
                ))}

                <div className="summary-row">
                  <span>Subtotal</span>
                  <b>{money(subtotal)}</b>
                </div>

                <div className="summary-row">
                  <span>Entrega</span>
                  <b>
                    {shipping === 0 ? 'Grátis' : money(shipping)}
                  </b>
                </div>

                <div className="summary-total">
                  <span>Total</span>
                  <strong>{money(total)}</strong>
                </div>

                <button
                  className="primary-btn full-btn"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting
                    ? 'Registrando pedido...'
                    : 'Confirmar pedido'}
                  <span>→</span>
                </button>

              </aside>

            </form>
          </section>
        </div>
      )}

      {ordersOpen && (
        <div className="overlay">
          <section className="orders-modal">

            <div className="drawer-head">
              <div>
                <span className="eyebrow">SUA CONTA</span>
                <h2>Meus pedidos</h2>
              </div>

              <button
                className="close-btn"
                onClick={() => setOrdersOpen(false)}
              >
                ×
              </button>
            </div>

            <form
              className="orders-search"
              onSubmit={(e) => {
                e.preventDefault();
                carregarPedidos(ordersEmail);
              }}
            >
              <label>
                Consulte pelo e-mail usado na compra
                <input
                  type="email"
                  required
                  value={ordersEmail}
                  onChange={(e) => setOrdersEmail(e.target.value)}
                  placeholder="voce@email.com"
                />
              </label>

              <button
                className="primary-btn"
                type="submit"
                disabled={ordersLoading}
              >
                {ordersLoading ? 'Buscando...' : 'Buscar pedidos'}
              </button>
            </form>

            {orders.length ? (
              <div className="orders-list">
                {orders.map((order) => (
                  <article className="order-card" key={order.id}>

                    <div className="order-card-head">
                      <div>
                        <small>Pedido</small>
                        <strong>{order.codigo}</strong>
                      </div>

                      <span className="order-status">
                        {order.situacao.replaceAll('_', ' ')}
                      </span>
                    </div>

                    <div className="order-card-meta">
                      <span>
                        {new Date(order.criadoEm).toLocaleString('pt-BR')}
                      </span>

                      <span>
                        {order.itens.length}{' '}
                        {order.itens.length === 1 ? 'item' : 'itens'}
                      </span>

                      <strong>{money(order.total)}</strong>
                    </div>

                    <div className="order-card-items">
                      {order.itens.map((item) => (
                        <span key={`${order.id}-${item.produtoId}`}>
                          {item.quantidade}× {item.nome}
                        </span>
                      ))}
                    </div>

                    <small className="order-payment">
                      Pagamento: {order.formaPagamento.replaceAll('_', ' ')}
                    </small>

                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state compact-empty">
                <span>▤</span>
                <strong>Nenhum pedido encontrado</strong>
                <p>
                  Informe o e-mail usado no checkout para consultar seu histórico.
                </p>
              </div>
            )}

          </section>
        </div>
      )}

      {completedOrder && (
        <div className="overlay">
          <section className="success-modal">

            <div className="success-icon">✓</div>

            <span className="eyebrow">PEDIDO REGISTRADO</span>

            <h2>Compra recebida!</h2>

            <p>Seu pedido foi salvo no sistema Comprai.</p>

            <div className="success-code">
              <small>NÚMERO DO PEDIDO</small>
              <strong>{completedOrder.codigo}</strong>
            </div>

            <div className="success-total">
              <span>Total</span>
              <strong>{money(completedOrder.total)}</strong>
            </div>

            <button
              className="primary-btn full-btn"
              onClick={() => {
                setCompletedOrder(null);
                abrirPedidos();
              }}
            >
              Acompanhar pedido <span>→</span>
            </button>

            <button
              className="secondary-btn"
              onClick={() => setCompletedOrder(null)}
            >
              Voltar à loja
            </button>

          </section>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}

    </div>
  );
}

export default App;
