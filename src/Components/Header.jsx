import { TriangleAlert } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useStore } from "../context/store.js";
import { lowStock } from "../lib/sales.js";

const pages = {
  "/": { kicker: "Livro-caixa · folha de hoje", title: "Caixa do dia" },
  "/vendas": { kicker: "Registradora · balcão", title: "Ponto de venda" },
  "/produtos": { kicker: "Prateleira · estoque", title: "Produtos" },
  "/clientes": { kicker: "Fichário · cadastro", title: "Clientes" },
  "/relatorios": { kicker: "Fechamento · conferência", title: "Relatórios" },
};

function Header() {
  const { produtos } = useStore();
  const { pathname } = useLocation();
  const alertas = lowStock(produtos).length;
  const page = pages[pathname] ?? { kicker: "Balcão", title: "Sistema de Vendas" };
  const hoje = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <header className="header">
      <div>
        <p className="header-kicker">{page.kicker}</p>
        <h1>{page.title}</h1>
        <p className="header-date">{hoje}</p>
      </div>

      {alertas > 0 ? (
        <Link to="/produtos" className="stock-alert">
          <TriangleAlert size={16} aria-hidden />
          {alertas} {alertas === 1 ? "item" : "itens"} repor no estoque
        </Link>
      ) : null}
    </header>
  );
}

export default Header;
