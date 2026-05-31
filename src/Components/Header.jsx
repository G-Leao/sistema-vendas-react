import { User } from "lucide-react";

function Header() {
  return (
    <header className="header">
      <h1>Sistema de Vendas</h1>

      <div className="user-info">
        <User size={20} />
        Admin
      </div>
    </header>
  );
}

export default Header;