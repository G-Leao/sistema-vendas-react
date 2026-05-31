function Dashboard() {
  return (
    <div className="dashboard">
      
      <p>Bem-vindo ao dashboard do sistema de vendas!</p>

      <div className="dashboard-cards">
        <div className="card">
          <h2>Total de Vendas</h2>
          <p>R$ 10.000,00</p>
      </div>

        <div className="card">
          <h2>Clientes Ativos</h2>
          <p>150</p>
        </div>

        <div className="card">
          <h2>Produtos em Estoque</h2>
          <p>50</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;