import { Home, Users, Package, FileText } from "lucide-react";
import { NavLink } from "react-router-dom";

function Sidebar() {
  return (
    <div className="sidebar">
      <h2>Menu</h2>

      <nav>
        <ul>
          <li>
            <NavLink to="/Vendas">
              <Home size={20} /> 
              VENDA
            </NavLink>
          </li>
          <li>
            <NavLink to="/Clientes">
              <Users size={20} /> 
              CLIENTES
            </NavLink>
          </li>
          <li>
            <NavLink to="/Produtos">
              <Package size={20} />
               PRODUTOS
            </NavLink>
          </li>
          <li>
            <NavLink to="/Relatorios">
              <FileText size={20} />
               RELATÓRIOS
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  );
}

export default Sidebar;
