import { ArrowRight, Package, Receipt, ShoppingCart, TriangleAlert, Users, Wallet } from "lucide-react";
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

  const cards = [
    {
      label: "Vendido hoje",
      value: formatMoney(resumo.vendidoHoje),
      detail: `${resumo.vendasHoje} venda(s) concluída(s)`,
      icon: Wallet,
    },
    {
      label: "Vendido no mês",
      value: formatMoney(resumo.vendidoMes),
      detail: `Ticket médio de ${formatMoney(resumo.ticketMedio)}`,
      icon: Receipt,
    },
    {
      label: "Clientes cadastrados",
      value: resumo.totalClientes,
      detail: `${resumo.vendasConcluidas} vendas no histórico`,
      icon: Users,
    },
    {
      label: "Unidades em estoque",
      value: resumo.unidadesEstoque,
      detail: `${resumo.totalProdutos} produtos · ${formatMoney(resumo.valorEstoque)} em mercadoria`,
      icon: Package,
    },
  ];

  return (
    <section className="page">
      <div className="stat-grid">
        {cards.map((card) => (
          <article className="stat-card" key={card.label}>
            <div className="stat-icon">
              <card.icon size={20} aria-hidden />
            </div>
            <p className="stat-label">{card.label}</p>
            <p className="stat-value">{card.value}</p>
            <p className="stat-detail">{card.detail}</p>
          </article>
        ))}
      </div>

      <div className="dashboard-grid">
        <article className="panel">
          <div className="panel-head">
            <h2>Vendas dos últimos 7 dias</h2>
            <Link to="/relatorios" className="text-link">
              Ver relatórios <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
          <div className="bar-chart" role="img" aria-label="Gráfico de barras das vendas dos últimos sete dias">
            {semana.map((dia) => (
              <div className="bar-column" key={dia.data}>
                <span className="bar-value">{dia.total ? formatMoney(dia.total) : ""}</span>
                <div
                  className="bar"
                  style={{ height: `${Math.max(4, (dia.total / maiorDia) * 100)}%` }}
                  title={`${formatDay(dia.data)}: ${formatMoney(dia.total)}`}
                />
                <span className="bar-label">{formatDay(dia.data)}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel-head">
            <h2>Estoque baixo</h2>
            <Link to="/produtos" className="text-link">
              Produtos <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
          {alertas.length ? (
            <ul className="alert-list">
              {alertas.map((produto) => (
                <li key={produto.id}>
                  <TriangleAlert size={16} aria-hidden />
                  <span>
                    <strong>{produto.nome}</strong>
                    <small>
                      {produto.estoque} un. · mínimo de {produto.estoqueMinimo}
                    </small>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Nenhum produto abaixo do estoque mínimo.</p>
          )}
        </article>
      </div>

      <article className="panel">
        <div className="panel-head">
          <h2>Vendas recentes</h2>
          <Link to="/vendas" className="text-link">
            Nova venda <ShoppingCart size={15} aria-hidden />
          </Link>
        </div>
        {recentes.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Número</th>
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
          <p className="empty">Nenhuma venda registrada ainda.</p>
        )}
      </article>
    </section>
  );
}

export default Dashboard;
