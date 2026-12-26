import {
  Ban,
  CheckCircle2,
  Minus,
  PackageSearch,
  Plus,
  ReceiptText,
  Search,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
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
  const [confirmandoCancelamento, setConfirmandoCancelamento] = useState(null);
  const buscaRef = useRef(null);

  // Tecla "/" pula direto para a busca, como bipar um código de barras.
  useEffect(() => {
    function onKey(event) {
      const alvo = event.target;
      const digitando =
        alvo instanceof HTMLElement &&
        (alvo.tagName === "INPUT" || alvo.tagName === "SELECT" || alvo.tagName === "TEXTAREA");
      if (event.key === "/" && !digitando) {
        event.preventDefault();
        buscaRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const produtosVisiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return produtos;
    return produtos.filter((produto) =>
      [produto.nome, produto.sku, produto.categoria].join(" ").toLowerCase().includes(termo),
    );
  }, [produtos, busca]);

  const itens = carrinho
    .map((item) => ({
      produto: produtos.find((p) => p.id === item.produtoId),
      quantidade: item.quantidade,
    }))
    .filter((item) => item.produto);

  const quantidadeNoCarrinho = (produtoId) =>
    carrinho.find((item) => item.produtoId === produtoId)?.quantidade ?? 0;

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
        `Cupom #${resultado.venda.numero} lançado: ${formatMoney(resultado.venda.total)} via ${resultado.venda.pagamento}. Estoque baixado.`,
      ],
    });
  }

  function cancelar(venda) {
    cancelVenda(venda.id);
    setConfirmandoCancelamento(null);
    setFeedback({
      tipo: "sucesso",
      mensagens: [`Cupom #${venda.numero} cancelado e itens devolvidos à prateleira.`],
    });
  }

  return (
    <section className="page pos-layout">
      <div className="pos-catalog">
        <article className="panel">
          <div className="panel-head">
            <h2>Prateleira</h2>
            <label className="search">
              <Search size={16} aria-hidden />
              <input
                ref={buscaRef}
                type="search"
                placeholder="Buscar por nome, SKU ou categoria"
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
              />
              <kbd aria-hidden>/</kbd>
            </label>
          </div>

          {produtosVisiveis.length ? (
            <div className="product-grid">
              {produtosVisiveis.map((produto) => {
                const noCarrinho = quantidadeNoCarrinho(produto.id);
                return (
                  <button
                    key={produto.id}
                    type="button"
                    className={`product-tile${noCarrinho ? " in-cart" : ""}`}
                    disabled={produto.estoque === 0}
                    aria-label={`Adicionar ${produto.nome} à venda`}
                    onClick={() => adicionar(produto)}
                  >
                    <span className="tile-category">{produto.categoria}</span>
                    <strong>{produto.nome}</strong>
                    <span className="tile-meta">
                      <span>{produto.sku}</span>
                      <span
                        className={
                          produto.estoque === 0
                            ? "stock-out"
                            : produto.estoque <= produto.estoqueMinimo
                              ? "stock-low"
                              : ""
                        }
                      >
                        {produto.estoque === 0
                          ? "esgotado"
                          : `${produto.estoque} em estoque`}
                      </span>
                    </span>
                    <span className="tile-foot">
                      <span className="tile-price">{formatMoney(produto.preco)}</span>
                      <span className="tile-add">
                        {noCarrinho ? (
                          <>
                            <CheckCircle2 size={13} aria-hidden /> {noCarrinho} no cupom
                          </>
                        ) : (
                          <>
                            <Plus size={13} aria-hidden /> lançar
                          </>
                        )}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="empty">
              <PackageSearch size={26} aria-hidden />
              <strong>Nada nessa prateleira</strong>
              {busca
                ? `Nenhum produto combina com "${busca}".`
                : "Cadastre produtos na tela de Produtos para começar a vender."}
            </div>
          )}
        </article>

        <article className="panel">
          <div className="panel-head">
            <h2>Cupons lançados</h2>
          </div>
          {vendas.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Cupom</th>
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
                        {venda.itens.map((item) => `${item.quantidade}x ${item.nome}`).join(", ")}
                      </td>
                      <td>
                        <span className={`badge badge-${venda.status}`}>
                          {venda.status === "concluida" ? "Concluída" : "Cancelada"}
                        </span>
                      </td>
                      <td className="num mono">{formatMoney(venda.total)}</td>
                      <td className="num">
                        {venda.status === "concluida" ? (
                          confirmandoCancelamento === venda.id ? (
                            <button
                              type="button"
                              className="confirm-btn"
                              onClick={() => cancelar(venda)}
                              onBlur={() => setConfirmandoCancelamento(null)}
                            >
                              Cancelar mesmo?
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="icon-btn danger"
                              title="Cancelar venda e devolver o estoque"
                              aria-label={`Cancelar cupom ${venda.numero}`}
                              onClick={() => setConfirmandoCancelamento(venda.id)}
                            >
                              <Ban size={16} aria-hidden />
                            </button>
                          )
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty">
              <ReceiptText size={26} aria-hidden />
              <strong>Nenhum cupom ainda</strong>
              Lance a primeira venda tocando numa etiqueta da prateleira.
            </div>
          )}
        </article>
      </div>

      <aside className="receipt" aria-label="Cupom da venda atual">
        <div className="receipt-head">
          <h2>Balcão</h2>
          <small>cupom de venda · sem valor fiscal</small>
          {feedback?.tipo === "sucesso" && !itens.length ? (
            <span className="paid-stamp">Pago</span>
          ) : null}
        </div>

        {feedback ? (
          <div className={`feedback feedback-${feedback.tipo}`} role="status" aria-live="polite">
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
                  <small>
                    {quantidade} × {formatMoney(produto.preco)}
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
                  <span>{quantidade}</span>
                  <button
                    type="button"
                    aria-label={`Aumentar ${produto.nome}`}
                    disabled={quantidade >= produto.estoque}
                    onClick={() => alterarQuantidade(produto, 1)}
                  >
                    <Plus size={14} aria-hidden />
                  </button>
                </div>
                <span className="cart-item-total">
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
          <p className="empty">
            *** cupom em branco ***
            <br />
            toque numa etiqueta para lançar
          </p>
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
            <dd>{formatMoney(totais.subtotal)}</dd>
          </div>
          <div>
            <dt>Desconto</dt>
            <dd>- {formatMoney(totais.desconto)}</dd>
          </div>
          <div className="receipt-total">
            <dt>Total</dt>
            <dd>{formatMoney(totais.total)}</dd>
          </div>
        </dl>

        <Button icon={CheckCircle2} disabled={!itens.length} onClick={finalizar} className="btn-block">
          Fechar cupom
        </Button>

        <div className="barcode" aria-hidden />
        <p className="barcode-number" aria-hidden>
          7 898001 260126
        </p>
      </aside>

      {itens.length ? (
        <div className="mobile-total-bar">
          <span>
            <small>
              {itens.reduce((soma, item) => soma + item.quantidade, 0)} itens no cupom
            </small>
            <span className="mono">{formatMoney(totais.total)}</span>
          </span>
          <Button icon={CheckCircle2} onClick={finalizar}>
            Fechar cupom
          </Button>
        </div>
      ) : null}
    </section>
  );
}

export default Vendas;
