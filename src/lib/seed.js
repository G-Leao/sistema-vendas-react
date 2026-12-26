// Dados de demonstração exibidos na primeira visita.
// As vendas são geradas com datas relativas a "hoje" para o dashboard
// e os relatórios nascerem vivos. Tudo pode ser apagado na tela de
// Relatórios ("Limpar todos os dados") ou restaurado para este estado.

const produtos = [
  { id: "prod-1", nome: "Fone Bluetooth AirBeat", sku: "ELE-001", categoria: "Eletrônicos", preco: 249.9, custo: 140, estoque: 18, estoqueMinimo: 5 },
  { id: "prod-2", nome: "Mouse sem fio ErgoClick", sku: "ELE-002", categoria: "Eletrônicos", preco: 129.9, custo: 68, estoque: 24, estoqueMinimo: 6 },
  { id: "prod-3", nome: "Teclado mecânico K87", sku: "ELE-003", categoria: "Eletrônicos", preco: 389.9, custo: 230, estoque: 9, estoqueMinimo: 4 },
  { id: "prod-4", nome: "Mochila urbana Transit 20L", sku: "ACE-001", categoria: "Acessórios", preco: 299.9, custo: 165, estoque: 12, estoqueMinimo: 4 },
  { id: "prod-5", nome: "Garrafa térmica Inox 750ml", sku: "ACE-002", categoria: "Acessórios", preco: 89.9, custo: 42, estoque: 3, estoqueMinimo: 8 },
  { id: "prod-6", nome: "Cadeira ergonômica Flex", sku: "ESC-001", categoria: "Escritório", preco: 1199.9, custo: 760, estoque: 5, estoqueMinimo: 2 },
  { id: "prod-7", nome: "Luminária de mesa LED", sku: "ESC-002", categoria: "Escritório", preco: 159.9, custo: 82, estoque: 15, estoqueMinimo: 5 },
  { id: "prod-8", nome: "Suporte articulado para monitor", sku: "ESC-003", categoria: "Escritório", preco: 219.9, custo: 118, estoque: 2, estoqueMinimo: 4 },
];

const clientes = [
  { id: "cli-1", nome: "Mariana Costa", telefone: "(42) 99912-3401", email: "mariana.costa@exemplo.com" },
  { id: "cli-2", nome: "Rafael Almeida", telefone: "(42) 98877-1020", email: "rafael.almeida@exemplo.com" },
  { id: "cli-3", nome: "Beatriz Nogueira", telefone: "(41) 99765-8843", email: "bia.nogueira@exemplo.com" },
  { id: "cli-4", nome: "Escritório Prado & Lima", telefone: "(42) 3223-4500", email: "compras@pradolima.exemplo.com" },
];

function daysAgo(days, hour = 10, minute = 30) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date;
}

function sale(numero, data, cliente, itens, pagamento, descontoPct = 0) {
  const subtotal = itens.reduce((sum, item) => sum + item.preco * item.quantidade, 0);
  const desconto = Math.round(subtotal * descontoPct) / 100;
  return {
    id: `venda-demo-${numero}`,
    numero,
    data: data.toISOString(),
    clienteId: cliente?.id ?? null,
    clienteNome: cliente?.nome ?? "Consumidor final",
    itens,
    subtotal: Math.round(subtotal * 100) / 100,
    descontoPct,
    desconto: Math.round(desconto * 100) / 100,
    total: Math.round((subtotal - desconto) * 100) / 100,
    pagamento,
    status: "concluida",
  };
}

function item(produtoId, quantidade) {
  const produto = produtos.find((p) => p.id === produtoId);
  return {
    produtoId,
    nome: produto.nome,
    sku: produto.sku,
    preco: produto.preco,
    quantidade,
  };
}

export function demoState() {
  const vendas = [
    sale(1001, daysAgo(6, 9, 15), clientes[0], [item("prod-1", 1)], "Pix"),
    sale(1002, daysAgo(5, 14, 40), clientes[1], [item("prod-2", 1), item("prod-7", 1)], "Cartão de crédito"),
    sale(1003, daysAgo(4, 11, 5), null, [item("prod-5", 2)], "Dinheiro"),
    sale(1004, daysAgo(3, 16, 20), clientes[3], [item("prod-6", 2), item("prod-8", 2)], "Boleto", 5),
    sale(1005, daysAgo(2, 10, 50), clientes[2], [item("prod-4", 1)], "Pix"),
    sale(1006, daysAgo(1, 15, 35), clientes[0], [item("prod-3", 1)], "Cartão de crédito", 10),
    sale(1007, daysAgo(0, 9, 10), clientes[1], [item("prod-1", 1), item("prod-5", 1)], "Pix"),
    sale(1008, daysAgo(0, 11, 45), null, [item("prod-2", 1)], "Cartão de débito"),
  ];
  return {
    produtos: structuredClone(produtos),
    clientes: structuredClone(clientes),
    vendas,
    proximoNumero: 1009,
  };
}

export function emptyState() {
  return { produtos: [], clientes: [], vendas: [], proximoNumero: 1001 };
}
