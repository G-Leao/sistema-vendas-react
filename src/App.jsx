import { Navigate, Route, Routes } from "react-router-dom";
import Header from "./Components/Header.jsx";
import Sidebar from "./Components/Sidebar.jsx";
import Clientes from "./Pages/Clientes.jsx";
import Dashboard from "./Pages/Dashboard.jsx";
import Produtos from "./Pages/Produtos.jsx";
import Relatorios from "./Pages/Relatorios.jsx";
import Vendas from "./Pages/Vendas.jsx";
import "./Styles/layout.css";

function App() {
  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Header />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/vendas" element={<Vendas />} />
          <Route path="/produtos" element={<Produtos />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/relatorios" element={<Relatorios />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
