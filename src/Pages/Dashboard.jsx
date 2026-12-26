import {
  ArrowRight,
  Package,
  Receipt,
  ReceiptText,
  ShoppingCart,
  TriangleAlert,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "../context/store.js";
import { formatDay, formatDateTime, formatMoney } from "../lib/format.js";
import { lowStock, salesByDay, summarize } from "../lib/sales.js";

function Dashboard() {
  const { vendas, produtos, clientes } = useStore();
  const resumo = summarize(vendas, produtos, clientes);
  const semana = salesByDay(vendas, 7);
  const maiorDia = Math.max(...semana.map((dia) => dia.total), 1);
  const recentes = vendas.slice(0, 5);
  const alertas = lowStock(produtos);

  const fichas = [
    {
      label: "Vendido no mês",
      value: formatMoney(resumo.vendidoMes),
      detail: `ticket médio de ${formatMoney(resumo.ticketMedio)}`,
      icon: Receipt,
    },
    {
      label: "Clientes no fichário",
      value: resumo.totalClientes,
      detail: `${resumo.vendasConcluidas} vendas no histórico`,
      icon: Users,
    },
    {
      label: "Unidades na prateleira",
      value: resumo.unidadesEstoque,
      detail: `${resumo.totalProdutos} produtos · ${formatMoney(resumo.valorEstoque)} em mercadoria`,
      icon: Package,
    },
  ];

  return (
    <section className="page">
      <div className="day-ledger">
        <article className="cash-sheet">
          <span className="cash-stamp" aria-hidden>
            caixa
            <br />
            aberto
          </span>
          <p className="cash-label">Entrou no caixa hoje</p>
          <p className="cash-value">{formatMoney(resumo.vendidoHoje)}</p>
          <p className="cash-detail">
            {resumo.vendasHoje === 0
              ? "nenhuma venda lançada ainda — o dia está em branco"
              : resumo.vendasHoje === 1
                ? "1 venda lançada na folha de hoje"
                : `${resumo.vendasHoje} vendas lançadas na folha de hoje`}
          </p>
          <div className="cash-actions">
            <Link to="/vendas" className="btn">
              <ShoppingCart size={17} aria-hidden /> Abrir o balcão
            </Link>
            <Link to="/relatorios" className="btn btn-ghost">
              Fechar o dia <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </article>

        <div className="ficha-stack">
          {fichas.map((ficha) => (
            <article className="ficha" key={ficha.label}>
              <span className="ficha-icon">
                <ficha.icon size={20} aria-hidden />
              </span>
              <div className="ficha-body">
                <p className="ficha-label">{ficha.label}</p>
                <p className="ficha-value">{ficha.value}</p>
                <p className="ficha-detail">{ficha.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="dashboard-grid">
        <article className="panel">
          <div className="panel-head">
            <h2>Fita da semana</h2>
            <Link to="/relatorios" className="text-link">
              Relatórios <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
          <div
            className="bar-chart"
            role="img"
            aria-label="Gráfico das vendas dos últimos sete dias"
          >
            {semana.map((dia, index) => (
              <div
                className={`bar-column${index === semana.length - 1 ? " hoje" : ""}`}
                key={dia.data}
              >
                <span className="bar-value">{dia.total ? formatMoney(dia.total) : ""}</span>
                <div
                  className="bar"
                  style={{ height: `${Math.max(3, (dia.total / maiorDia) * 78)}%` }}
                  title={`${formatDay(dia.data)}: ${formatMoney(dia.total)}`}
                />
                <span className="bar-label">
                  {index === semana.length - 1 ? "hoje" : formatDay(dia.data)}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel-head">
            <h2>Repor na prateleira</h2>
            <Link to="/produtos" className="text-link">
              Produtos <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
          {alertas.length ? (
            <ul className="alert-list">
              {alertas.map((produto) => (
                <li key={produto.id}>
                  <TriangleAlert size={17} aria-hidden />
                  <span>
                    <strong>{produto.nome}</strong>
                    <small>
                      restam {produto.estoque} un. · mínimo de {produto.estoqueMinimo}
                    </small>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty">
              <Package size={26} aria-hidden />
              <strong>Prateleira em ordem</strong>
              Nenhum produto abaixo do estoque mínimo.
            </div>
          )}
        </article>
      </div>

      <article className="panel">
        <div className="panel-head">
          <h2>Últimos lançamentos</h2>
          <Link to="/vendas" className="text-link">
            Nova venda <ShoppingCart size={15} aria-hidden />
          </Link>
        </div>
        {recentes.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Cupom</th>
                  <th>Data</th>
                  <th>Cliente</th>
                  <th>Pagamento</th>
                  <th>Status</th>
                  <th className="num">Total</th>
                </tr>
              </thead>
              <tbody>
                {recentes.map((venda) => (
                  <tr key={venda.id}>
                    <td className="mono">#{venda.numero}</td>
                    <td>{formatDateTime(venda.data)}</td>
                    <td>{venda.clienteNome}</td>
                    <td>{venda.pagamento}</td>
                    <td>
                      <span className={`badge badge-${venda.status}`}>
                        {venda.status === "concluida" ? "Concluída" : "Cancelada"}
                      </span>
                    </td>
                    <td className="num mono">{formatMoney(venda.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            <ReceiptText size={26} aria-hidden />
            <strong>Folha em branco</strong>
            Nenhuma venda registrada ainda. A primeira sai pelo balcão.
          </div>
        )}
      </article>
    </section>
  );
}

export default Dashboard;
