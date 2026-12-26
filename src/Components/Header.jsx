import { TriangleAlert } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useStore } from "../context/store.js";
import { lowStock } from "../lib/sales.js";

const titles = {
  "/": "Dashboard",
  "/vendas": "Ponto de venda",
  "/produtos": "Produtos",
  "/clientes": "Clientes",
  "/relatorios": "Relatórios",
};

function Header() {
  const { produtos } = useStore();
  const { pathname } = useLocation();
  const alertas = lowStock(produtos).length;
  const hoje = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <header className="header">
      <div>
        <h1>{titles[pathname] ?? "Sistema de Vendas"}</h1>
        <p className="header-date">{hoje}</p>
      </div>

      {alertas > 0 ? (
        <Link to="/produtos" className="stock-alert">
          <TriangleAlert size={17} aria-hidden />
          {alertas} {alertas === 1 ? "produto" : "produtos"} com estoque baixo
        </Link>
      ) : null}
    </header>
  );
}

export default Header;
