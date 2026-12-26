import { Mail, Pencil, Phone, Plus, Search, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import Button from "../Components/Button.jsx";
import { useStore } from "../context/store.js";
import { formatMoney } from "../lib/format.js";
import { customerTotals } from "../lib/sales.js";

const emptyForm = { id: null, nome: "", telefone: "", email: "" };

function Clientes() {
  const { clientes, vendas, saveCliente, deleteCliente } = useStore();
  const [busca, setBusca] = useState("");
  const [form, setForm] = useState(null);
  const [erro, setErro] = useState("");
  const totais = useMemo(() => customerTotals(vendas), [vendas]);

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return clientes;
    return clientes.filter((cliente) =>
      [cliente.nome, cliente.telefone, cliente.email].join(" ").toLowerCase().includes(termo),
    );
  }, [clientes, busca]);

  function salvar(event) {
    event.preventDefault();
    if (!form.nome.trim()) return setErro("Informe o nome do cliente.");
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      return setErro("Informe um e-mail válido ou deixe o campo vazio.");
    saveCliente({
      id: form.id,
      nome: form.nome.trim(),
      telefone: form.telefone.trim(),
      email: form.email.trim(),
    });
    setForm(null);
    setErro("");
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
          <h2>{clientes.length} clientes cadastrados</h2>
          <div className="panel-actions">
            <label className="search">
              <Search size={16} aria-hidden />
              <input
                type="search"
                placeholder="Buscar cliente"
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
              />
            </label>
            <Button
              icon={Plus}
              onClick={() => {
                setErro("");
                setForm({ ...emptyForm });
              }}
            >
              Novo cliente
            </Button>
          </div>
        </div>

        {form ? (
          <form className="form-grid" onSubmit={salvar}>
            <label className="span-2">
              Nome *
              <input {...campo("nome")} placeholder="Nome completo ou empresa" autoFocus />
            </label>
            <label>
              Telefone
              <input {...campo("telefone")} placeholder="(42) 99999-0000" />
            </label>
            <label>
              E-mail
              <input {...campo("email")} type="email" placeholder="cliente@exemplo.com" />
            </label>
            {erro ? (
              <p className="form-error span-2" role="alert">
                {erro}
              </p>
            ) : null}
            <div className="form-actions span-2">
              <Button type="submit">{form.id ? "Salvar alterações" : "Cadastrar cliente"}</Button>
              <Button variant="ghost" icon={X} onClick={() => setForm(null)}>
                Cancelar
              </Button>
            </div>
          </form>
        ) : null}

        {visiveis.length ? (
          <div className="customer-grid">
            {visiveis.map((cliente) => {
              const total = totais.get(cliente.id);
              return (
                <article className="customer-card" key={cliente.id}>
                  <div className="customer-head">
                    <span className="avatar" aria-hidden>
                      {cliente.nome
                        .split(" ")
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((parte) => parte[0])
                        .join("")
                        .toUpperCase()}
                    </span>
                    <div>
                      <strong>{cliente.nome}</strong>
                      <small>
                        {total
                          ? `${total.compras} compra(s) · ${formatMoney(total.total)}`
                          : "Nenhuma compra ainda"}
                      </small>
                    </div>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        title="Editar cliente"
                        onClick={() => {
                          setErro("");
                          setForm({ ...cliente });
                        }}
                      >
                        <Pencil size={15} aria-hidden />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title="Excluir cliente"
                        onClick={() => deleteCliente(cliente.id)}
                      >
                        <Trash2 size={15} aria-hidden />
                      </button>
                    </div>
                  </div>
                  {cliente.telefone ? (
                    <p className="customer-line">
                      <Phone size={14} aria-hidden /> {cliente.telefone}
                    </p>
                  ) : null}
                  {cliente.email ? (
                    <p className="customer-line">
                      <Mail size={14} aria-hidden /> {cliente.email}
                    </p>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : (
          <p className="empty">Nenhum cliente encontrado.</p>
        )}
      </article>
    </section>
  );
}

export default Clientes;
