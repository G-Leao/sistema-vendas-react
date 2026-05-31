import Sidebar from "./Components/Sidebar";
import Header from "./Components/Header";
import { Routes, Route } from "react-router-dom";

import Dashboard from "./Pages/Dashboard";
import Clientes from "./Pages/Clientes";
import Produtos from "./Pages/Produtos";
import Relatorios from "./Pages/Relatorios";

import "./Styles/layout.css";

function App() {
  return (
    <div className="app">
      <Sidebar />

      <div className="main">
        <Header />

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/produtos" element={<Produtos />} />
          <Route path="/relatorios" element={<Relatorios />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
