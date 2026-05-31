import { useState } from "react";

function Clientes() {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");

  const [clientes, setClientes] = useState([]);

  function adicionarCliente() {
    if (!nome || !telefone) return;

    const novoCliente = {
      id: Date.now(),
      nome,
      telefone,
    };

    setClientes([...clientes, novoCliente]);

    setNome("");
    setTelefone("");
  }

  function removerCliente(id) {
    setClientes(clientes.filter(cliente => cliente.id !== id));
  }

  return (
    <div className="clientes-page">
      <h1>Clientes</h1>

      <div className="cliente-form">
        <input
          type="text"
          placeholder="Nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />

        <input
          type="text"
          placeholder="Telefone"
          value={telefone}
          onChange={(e) => setTelefone(e.target.value)}
        />

        <button onClick={adicionarCliente}>
          Adicionar Cliente
        </button>
      </div>

      <div className="clientes-lista">
        {clientes.map((cliente) => (
          <div className="cliente-card" key={cliente.id}>
            <div>
              <h3>{cliente.nome}</h3>
              <p>{cliente.telefone}</p>
            </div>

            <button
              onClick={() => removerCliente(cliente.id)}
            >
              Remover
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Clientes;