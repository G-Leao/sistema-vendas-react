import { Ban, CheckCircle2, Minus, Plus, Search, ShoppingCart, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import Button from "../Components/Button.jsx";
import { useStore } from "../context/store.js";
import { formatDateTime, formatMoney } from "../lib/format.js";
import { PAYMENT_METHODS, calcTotals } from "../lib/sales.js";

function Vendas() {
  const { produtos, clientes, vendas, createVenda, cancelVenda } = useStore();
  const [busca, setBusca] = useState("");
  const [carrinho, setCarrinho] = useState([]); // [{ produtoId, quantidade }]
  const [clienteId, setClienteId] = useState("");
  const [pagamento, setPagamento] = useState(PAYMENT_METHODS[0]);
  const [descontoPct, setDescontoPct] = useState(0);
  const [feedback, setFeedback] = useState(null);

  const produtosVisiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return produtos;
    return produtos.filter((produto) =>
      [produto.nome, produto.sku, produto.categoria]
        .join(" ")
        .toLowerCase()
        .includes(termo),
    );
  }, [produtos, busca]);

  const itens = carrinho
    .map((item) => ({
      produto: produtos.find((p) => p.id === item.produtoId),
      quantidade: item.quantidade,
    }))
    .filter((item) => item.produto);

  const totais = calcTotals(itens, descontoPct);

  function adicionar(produto) {
    setFeedback(null);
    setCarrinho((atual) => {
      const existente = atual.find((item) => item.produtoId === produto.id);
      if (existente) {
        return atual.map((item) =>
          item.produtoId === produto.id
            ? { ...item, quantidade: Math.min(produto.estoque, item.quantidade + 1) }
            : item,
        );
      }
      return [...atual, { produtoId: produto.id, quantidade: 1 }];
    });
  }

  function alterarQuantidade(produto, delta) {
    setCarrinho((atual) =>
      atual
        .map((item) =>
          item.produtoId === produto.id
            ? {
                ...item,
                quantidade: Math.min(produto.estoque, Math.max(0, item.quantidade + delta)),
              }
            : item,
        )
        .filter((item) => item.quantidade > 0),
    );
  }

  function finalizar() {
    const resultado = createVenda({
      cart: itens,
      clienteId: clienteId || null,
      pagamento,
      descontoPct,
    });
    if (resultado.errors) {
      setFeedback({ tipo: "erro", mensagens: resultado.errors });
      return;
    }
    setCarrinho([]);
    setDescontoPct(0);
    setClienteId("");
    setFeedback({
      tipo: "sucesso",
      mensagens: [
        `Venda #${resultado.venda.numero} registrada: ${formatMoney(resultado.venda.total)} via ${resultado.venda.pagamento}. Estoque atualizado.`,
      ],
    });
  }

  return (
    <section className="page pos-layout">
      <div className="pos-catalog">
        <article className="panel">
          <div className="panel-head">
            <h2>Produtos</h2>
            <label className="search">
              <Search size={16} aria-hidden />
              <input
                type="search"
                placeholder="Buscar por nome, SKU ou categoria"
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
              />
            </label>
          </div>

          {produtosVisiveis.length ? (
            <div className="product-grid">
              {produtosVisiveis.map((produto) => (
                <button
                  key={produto.id}
                  type="button"
                  className="product-tile"
                  disabled={produto.estoque === 0}
                  onClick={() => adicionar(produto)}
                >
                  <span className="tile-category">{produto.categoria}</span>
                  <strong>{produto.nome}</strong>
                  <span className="tile-meta">
                    <span className="mono">{produto.sku}</span>
                    <span className={produto.estoque <= produto.estoqueMinimo ? "stock-low" : ""}>
                      {produto.estoque} em estoque
                    </span>
                  </span>
                  <span className="tile-price">{formatMoney(produto.preco)}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="empty">
              Nenhum produto encontrado. Cadastre produtos na tela de Produtos.
            </p>
          )}
        </article>

        <article className="panel">
          <div className="panel-head">
            <h2>Histórico de vendas</h2>
          </div>
          {vendas.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Número</th>
                    <th>Data</th>
                    <th>Cliente</th>
                    <th>Itens</th>
                    <th>Status</th>
                    <th className="num">Total</th>
                    <th aria-label="Ações" />
                  </tr>
                </thead>
                <tbody>
                  {vendas.map((venda) => (
                    <tr key={venda.id}>
                      <td className="mono">#{venda.numero}</td>
                      <td>{formatDateTime(venda.data)}</td>
                      <td>{venda.clienteNome}</td>
                      <td>
                        {venda.itens
                          .map((item) => `${item.quantidade}x ${item.nome}`)
                          .join(", ")}
                      </td>
                      <td>
                        <span className={`badge badge-${venda.status}`}>
                          {venda.status === "concluida" ? "Concluída" : "Cancelada"}
                        </span>
                      </td>
                      <td className="num mono">{formatMoney(venda.total)}</td>
                      <td className="num">
                        {venda.status === "concluida" ? (
                          <button
                            type="button"
                            className="icon-btn danger"
                            title="Cancelar venda e devolver o estoque"
                            onClick={() => cancelVenda(venda.id)}
                          >
                            <Ban size={16} aria-hidden />
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="empty">Nenhuma venda registrada ainda.</p>
          )}
        </article>
      </div>

      <aside className="receipt" aria-label="Resumo da venda atual">
        <div className="receipt-head">
          <ShoppingCart size={18} aria-hidden />
          <h2>Venda atual</h2>
        </div>

        {feedback ? (
          <div className={`feedback feedback-${feedback.tipo}`} role="status">
            {feedback.tipo === "sucesso" ? <CheckCircle2 size={16} aria-hidden /> : null}
            <ul>
              {feedback.mensagens.map((mensagem) => (
                <li key={mensagem}>{mensagem}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {itens.length ? (
          <ul className="cart-list">
            {itens.map(({ produto, quantidade }) => (
              <li key={produto.id}>
                <div className="cart-item-info">
                  <strong>{produto.nome}</strong>
                  <small className="mono">
                    {formatMoney(produto.preco)} / un.
                  </small>
                </div>
                <div className="qty">
                  <button
                    type="button"
                    aria-label={`Diminuir ${produto.nome}`}
                    onClick={() => alterarQuantidade(produto, -1)}
                  >
                    <Minus size={14} aria-hidden />
                  </button>
                  <span className="mono">{quantidade}</span>
                  <button
                    type="button"
                    aria-label={`Aumentar ${produto.nome}`}
                    disabled={quantidade >= produto.estoque}
                    onClick={() => alterarQuantidade(produto, 1)}
                  >
                    <Plus size={14} aria-hidden />
                  </button>
                </div>
                <span className="mono cart-item-total">
                  {formatMoney(produto.preco * quantidade)}
                </span>
                <button
                  type="button"
                  className="icon-btn danger"
                  aria-label={`Remover ${produto.nome}`}
                  onClick={() => alterarQuantidade(produto, -quantidade)}
                >
                  <Trash2 size={15} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">Clique em um produto para adicioná-lo à venda.</p>
        )}

        <div className="receipt-fields">
          <label>
            Cliente
            <select value={clienteId} onChange={(event) => setClienteId(event.target.value)}>
              <option value="">Consumidor final</option>
              {clientes.map((cliente) => (
                <option key={cliente.id} value={cliente.id}>
                  {cliente.nome}
                </option>
              ))}
            </select>
          </label>
          <label>
            Pagamento
            <select value={pagamento} onChange={(event) => setPagamento(event.target.value)}>
              {PAYMENT_METHODS.map((metodo) => (
                <option key={metodo} value={metodo}>
                  {metodo}
                </option>
              ))}
            </select>
          </label>
          <label>
            Desconto (%)
            <input
              type="number"
              min="0"
              max="100"
              step="1"
              value={descontoPct}
              onChange={(event) => setDescontoPct(event.target.value)}
            />
          </label>
        </div>

        <dl className="receipt-totals">
          <div>
            <dt>Subtotal</dt>
            <dd className="mono">{formatMoney(totais.subtotal)}</dd>
          </div>
          <div>
            <dt>Desconto</dt>
            <dd className="mono">- {formatMoney(totais.desconto)}</dd>
          </div>
          <div className="receipt-total">
            <dt>Total</dt>
            <dd className="mono">{formatMoney(totais.total)}</dd>
          </div>
        </dl>

        <Button icon={CheckCircle2} disabled={!itens.length} onClick={finalizar} className="btn-block">
          Finalizar venda
        </Button>
      </aside>
    </section>
  );
}

export default Vendas;
