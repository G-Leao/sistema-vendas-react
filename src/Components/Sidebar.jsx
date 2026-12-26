import { BarChart3, LayoutDashboard, Package, ReceiptText, ShoppingCart, Users } from "lucide-react";
import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Caixa do dia", icon: LayoutDashboard, end: true },
  { to: "/vendas", label: "Vendas", icon: ShoppingCart },
  { to: "/produtos", label: "Produtos", icon: Package },
  { to: "/clientes", label: "Clientes", icon: Users },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark" aria-hidden>
          <ReceiptText size={24} strokeWidth={2.2} />
        </span>
        <span className="brand-text">
          <strong>Balcão</strong>
          <small>sistema de vendas</small>
        </span>
      </div>

      <nav aria-label="Navegação principal">
        <ul>
          {links.map((link, index) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.end}>
                <span className="nav-number">{String(index + 1).padStart(2, "0")}</span>
                <link.icon size={19} strokeWidth={2.1} aria-hidden />
                <span>{link.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <p className="sidebar-foot">
        *** dados salvos
        <br />
        neste navegador ***
        <br />
        sem servidor, sem cadastro
      </p>
    </aside>
  );
}

export default Sidebar;
