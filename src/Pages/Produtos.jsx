import { CheckCircle2, Package, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import Button from "../Components/Button.jsx";
import { useStore } from "../context/store.js";
import { formatMoney, parseMoneyInput } from "../lib/format.js";

const emptyForm = {
  id: null,
  nome: "",
  sku: "",
  categoria: "",
  preco: "",
  custo: "",
  estoque: "",
  estoqueMinimo: "5",
};

function Produtos() {
  const { produtos, saveProduto, deleteProduto } = useStore();
  const [busca, setBusca] = useState("");
  const [form, setForm] = useState(null);
  const [erro, setErro] = useState("");
  const [feedback, setFeedback] = useState("");
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(null);

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return produtos;
    return produtos.filter((produto) =>
      [produto.nome, produto.sku, produto.categoria].join(" ").toLowerCase().includes(termo),
    );
  }, [produtos, busca]);

  function abrirEdicao(produto) {
    setErro("");
    setForm(
      produto
        ? {
            ...produto,
            preco: String(produto.preco).replace(".", ","),
            custo: String(produto.custo).replace(".", ","),
            estoque: String(produto.estoque),
            estoqueMinimo: String(produto.estoqueMinimo),
          }
        : { ...emptyForm },
    );
  }

  function salvar(event) {
    event.preventDefault();
    const preco = parseMoneyInput(form.preco);
    const estoque = Number.parseInt(form.estoque, 10);
    if (!form.nome.trim()) return setErro("Informe o nome do produto.");
    if (!(preco > 0)) return setErro("Informe um preço de venda maior que zero.");
    if (!Number.isFinite(estoque) || estoque < 0)
      return setErro("Informe o estoque atual (zero ou mais).");

    saveProduto({
      id: form.id,
      nome: form.nome.trim(),
      sku: form.sku.trim() || "SEM-SKU",
      categoria: form.categoria.trim() || "Geral",
      preco,
      custo: parseMoneyInput(form.custo),
      estoque,
      estoqueMinimo: Math.max(0, Number.parseInt(form.estoqueMinimo, 10) || 0),
    });
    setFeedback(
      form.id ? `"${form.nome.trim()}" atualizado na prateleira.` : `"${form.nome.trim()}" entrou na prateleira.`,
    );
    setForm(null);
    setErro("");
  }

  function excluir(produto) {
    deleteProduto(produto.id);
    setConfirmandoExclusao(null);
    setFeedback(`"${produto.nome}" saiu da prateleira.`);
  }

  function campo(nome) {
    return {
      value: form[nome],
      onChange: (event) => setForm({ ...form, [nome]: event.target.value }),
    };
  }

  return (
    <section className="page">
      <article className="panel">
        <div className="panel-head">
          <h2>{produtos.length} produtos cadastrados</h2>
          <div className="panel-actions">
            <label className="search">
              <Search size={16} aria-hidden />
              <input
                type="search"
                placeholder="Buscar produto"
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
              />
            </label>
            <Button icon={Plus} onClick={() => abrirEdicao(null)}>
              Novo produto
            </Button>
          </div>
        </div>

        {feedback ? (
          <div className="feedback feedback-sucesso" role="status" aria-live="polite">
            <CheckCircle2 size={16} aria-hidden />
            {feedback}
          </div>
        ) : null}

        {form ? (
          <form className="form-grid" onSubmit={salvar}>
            <label className="span-2">
              Nome *
              <input {...campo("nome")} placeholder="Ex.: Fone Bluetooth" autoFocus />
            </label>
            <label>
              SKU
              <input {...campo("sku")} placeholder="ELE-001" />
            </label>
            <label>
              Categoria
              <input {...campo("categoria")} placeholder="Eletrônicos" />
            </label>
            <label>
              Preço de venda (R$) *
              <input {...campo("preco")} inputMode="decimal" placeholder="249,90" />
            </label>
            <label>
              Custo (R$)
              <input {...campo("custo")} inputMode="decimal" placeholder="140,00" />
            </label>
            <label>
              Estoque atual *
              <input {...campo("estoque")} type="number" min="0" step="1" />
            </label>
            <label>
              Estoque mínimo
              <input {...campo("estoqueMinimo")} type="number" min="0" step="1" />
            </label>
            {erro ? (
              <p className="form-error span-2" role="alert">
                {erro}
              </p>
            ) : null}
            <div className="form-actions span-2">
              <Button type="submit">{form.id ? "Salvar alterações" : "Cadastrar produto"}</Button>
              <Button variant="ghost" icon={X} onClick={() => setForm(null)}>
                Cancelar
              </Button>
            </div>
          </form>
        ) : null}

        {visiveis.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>SKU</th>
                  <th>Categoria</th>
                  <th className="num">Preço</th>
                  <th className="num">Margem</th>
                  <th className="num">Estoque</th>
                  <th aria-label="Ações" />
                </tr>
              </thead>
              <tbody>
                {visiveis.map((produto) => {
                  const margem =
                    produto.preco > 0
                      ? Math.round(((produto.preco - produto.custo) / produto.preco) * 100)
                      : 0;
                  const baixo = produto.estoque <= produto.estoqueMinimo;
                  return (
                    <tr key={produto.id}>
                      <td>
                        <strong>{produto.nome}</strong>
                      </td>
                      <td className="mono">{produto.sku}</td>
                      <td>{produto.categoria}</td>
                      <td className="num mono">{formatMoney(produto.preco)}</td>
                      <td className="num mono">{produto.custo ? `${margem}%` : "-"}</td>
                      <td className="num">
                        <span className={`badge ${baixo ? "badge-baixo" : "badge-ok"}`}>
                          {produto.estoque} un.
                        </span>
                      </td>
                      <td className="num row-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Editar produto"
                          onClick={() => abrirEdicao(produto)}
                        >
                          <Pencil size={15} aria-hidden />
                        </button>
                        {confirmandoExclusao === produto.id ? (
                          <button
                            type="button"
                            className="confirm-btn"
                            onClick={() => excluir(produto)}
                            onBlur={() => setConfirmandoExclusao(null)}
                          >
                            Excluir mesmo?
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="icon-btn danger"
                            title="Excluir produto"
                            aria-label={`Excluir ${produto.nome}`}
                            onClick={() => setConfirmandoExclusao(produto.id)}
                          >
                            <Trash2 size={15} aria-hidden />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            <Package size={26} aria-hidden />
            <strong>Prateleira vazia por aqui</strong>
            {busca
              ? `Nenhum produto combina com "${busca}".`
              : "Cadastre o primeiro produto para começar a vender."}
          </div>
        )}
      </article>
    </section>
  );
}

export default Produtos;
