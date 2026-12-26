import { CheckCircle2, Download, Eraser, ReceiptText, RotateCcw, Trophy } from "lucide-react";
import { useState } from "react";
import Button from "../Components/Button.jsx";
import { useStore } from "../context/store.js";
import { formatMoney } from "../lib/format.js";
import {
  paymentBreakdown,
  salesToCsv,
  summarize,
  topProducts,
} from "../lib/sales.js";

function Relatorios() {
  const { vendas, produtos, clientes, resetDemo, clearAll } = useStore();
  const resumo = summarize(vendas, produtos, clientes);
  const melhores = topProducts(vendas, 5);
  const pagamentos = paymentBreakdown(vendas);
  const maiorReceita = Math.max(...melhores.map((item) => item.receita), 1);
  const canceladas = vendas.filter((venda) => venda.status === "cancelada").length;
  const [feedback, setFeedback] = useState("");
  const [confirmando, setConfirmando] = useState(null);

  function exportarCsv() {
    const blob = new Blob(["\uFEFF" + salesToCsv(vendas)], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "vendas.csv";
    link.click();
    URL.revokeObjectURL(url);
    setFeedback("Histórico exportado em vendas.csv — é só abrir na planilha.");
  }

  function restaurar() {
    resetDemo();
    setConfirmando(null);
    setFeedback("Dados de demonstração restaurados, como na primeira visita.");
  }

  function limpar() {
    clearAll();
    setConfirmando(null);
    setFeedback("Livro-caixa zerado. Produtos, clientes e vendas foram apagados deste navegador.");
  }

  const indicadores = [
    { label: "Receita total", value: formatMoney(resumo.totalVendido) },
    { label: "Vendas concluídas", value: resumo.vendasConcluidas },
    { label: "Ticket médio", value: formatMoney(resumo.ticketMedio) },
    { label: "Vendas canceladas", value: canceladas },
    { label: "Valor em estoque", value: formatMoney(resumo.valorEstoque) },
    { label: "Clientes", value: resumo.totalClientes },
  ];

  return (
    <section className="page">
      {feedback ? (
        <div className="feedback feedback-sucesso" role="status" aria-live="polite">
          <CheckCircle2 size={16} aria-hidden />
          {feedback}
        </div>
      ) : null}

      <div className="stat-grid">
        {indicadores.map((item) => (
          <article className="ficha" key={item.label}>
            <p className="ficha-label">{item.label}</p>
            <p className="ficha-value">{item.value}</p>
          </article>
        ))}
      </div>

      <div className="dashboard-grid">
        <article className="panel">
          <div className="panel-head">
            <h2>Produtos que mais vendem</h2>
          </div>
          {melhores.length ? (
            <ul className="rank-list">
              {melhores.map((item, index) => (
                <li key={item.produtoId}>
                  <span className="rank-number mono">{index + 1}</span>
                  <div className="rank-info">
                    <strong>{item.nome}</strong>
                    <div className="rank-bar">
                      <span style={{ width: `${(item.receita / maiorReceita) * 100}%` }} />
                    </div>
                    <small>
                      {item.quantidade} un. vendidas · {formatMoney(item.receita)}
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty">
              <Trophy size={26} aria-hidden />
              <strong>Pódio vazio</strong>
              Sem vendas concluídas para ranquear ainda.
            </div>
          )}
        </article>

        <article className="panel">
          <div className="panel-head">
            <h2>Formas de pagamento</h2>
          </div>
          {pagamentos.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Forma</th>
                    <th className="num">Vendas</th>
                    <th className="num">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {pagamentos.map((item) => (
                    <tr key={item.pagamento}>
                      <td>{item.pagamento}</td>
                      <td className="num mono">{item.quantidade}</td>
                      <td className="num mono">{formatMoney(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty">
              <ReceiptText size={26} aria-hidden />
              <strong>Caixa sem lançamentos</strong>
              Sem vendas concluídas ainda.
            </div>
          )}
        </article>
      </div>

      <article className="panel">
        <div className="panel-head">
          <h2>Dados</h2>
        </div>
        <p className="panel-text">
          Produtos, clientes e vendas ficam salvos apenas neste navegador
          (localStorage). Exporte o histórico em CSV para abrir em planilha,
          restaure os dados de demonstração ou comece do zero.
        </p>
        <div className="data-actions">
          <Button icon={Download} onClick={exportarCsv} disabled={!vendas.length}>
            Exportar vendas (CSV)
          </Button>
          {confirmando === "restaurar" ? (
            <button
              type="button"
              className="confirm-btn"
              onClick={restaurar}
              onBlur={() => setConfirmando(null)}
            >
              Substituir pelos dados de demonstração?
            </button>
          ) : (
            <Button variant="ghost" icon={RotateCcw} onClick={() => setConfirmando("restaurar")}>
              Restaurar demonstração
            </Button>
          )}
          {confirmando === "limpar" ? (
            <button
              type="button"
              className="confirm-btn"
              onClick={limpar}
              onBlur={() => setConfirmando(null)}
            >
              Apagar tudo mesmo?
            </button>
          ) : (
            <Button variant="danger-ghost" icon={Eraser} onClick={() => setConfirmando("limpar")}>
              Limpar todos os dados
            </Button>
          )}
        </div>
      </article>
    </section>
  );
}

export default Relatorios;
