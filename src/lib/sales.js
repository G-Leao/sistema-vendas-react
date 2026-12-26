// Regras de negócio puras do sistema de vendas.
// Sem React e sem acesso ao navegador: tudo aqui é testável isolado.

export const PAYMENT_METHODS = ["Pix", "Cartão de crédito", "Cartão de débito", "Dinheiro", "Boleto"];

export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

/** Itens do carrinho: [{ produto, quantidade }] */
export function cartSubtotal(cart) {
  return roundMoney(
    cart.reduce((sum, item) => sum + item.produto.preco * item.quantidade, 0),
  );
}

export function calcTotals(cart, descontoPct = 0) {
  const subtotal = cartSubtotal(cart);
  const pct = Math.min(100, Math.max(0, Number(descontoPct) || 0));
  const desconto = roundMoney((subtotal * pct) / 100);
  return { subtotal, descontoPct: pct, desconto, total: roundMoney(subtotal - desconto) };
}

/** Retorna lista de erros; vazia significa carrinho válido. */
export function validateCart(cart) {
  const errors = [];
  if (!cart.length) errors.push("Adicione pelo menos um produto à venda.");
  for (const item of cart) {
    if (item.quantidade < 1) {
      errors.push(`Quantidade inválida para ${item.produto.nome}.`);
    }
    if (item.quantidade > item.produto.estoque) {
      errors.push(
        `${item.produto.nome}: estoque de ${item.produto.estoque} unidade(s), ` +
          `mas o carrinho pede ${item.quantidade}.`,
      );
    }
  }
  return errors;
}

export function buildSale({ cart, cliente, pagamento, descontoPct = 0, numero, data = new Date() }) {
  const totals = calcTotals(cart, descontoPct);
  return {
    id: `venda-${data.getTime()}-${numero}`,
    numero,
    data: data.toISOString(),
    clienteId: cliente?.id ?? null,
    clienteNome: cliente?.nome ?? "Consumidor final",
    itens: cart.map((item) => ({
      produtoId: item.produto.id,
      nome: item.produto.nome,
      sku: item.produto.sku,
      preco: item.produto.preco,
      quantidade: item.quantidade,
    })),
    ...totals,
    pagamento,
    status: "concluida",
  };
}

/** Baixa de estoque ao concluir a venda. */
export function applySaleToStock(produtos, venda) {
  const sold = new Map(venda.itens.map((item) => [item.produtoId, item.quantidade]));
  return produtos.map((produto) =>
    sold.has(produto.id)
      ? { ...produto, estoque: Math.max(0, produto.estoque - sold.get(produto.id)) }
      : produto,
  );
}

/** Devolve o estoque ao cancelar a venda. */
export function revertSaleFromStock(produtos, venda) {
  const sold = new Map(venda.itens.map((item) => [item.produtoId, item.quantidade]));
  return produtos.map((produto) =>
    sold.has(produto.id)
      ? { ...produto, estoque: produto.estoque + sold.get(produto.id) }
      : produto,
  );
}

export function completedSales(vendas) {
  return vendas.filter((venda) => venda.status === "concluida");
}

function sameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function summarize(vendas, produtos, clientes, now = new Date()) {
  const done = completedSales(vendas);
  const totalVendido = roundMoney(done.reduce((sum, venda) => sum + venda.total, 0));
  const hoje = done.filter((venda) => sameDay(new Date(venda.data), now));
  const mes = done.filter((venda) => {
    const data = new Date(venda.data);
    return data.getFullYear() === now.getFullYear() && data.getMonth() === now.getMonth();
  });
  return {
    totalVendido,
    vendasConcluidas: done.length,
    ticketMedio: done.length ? roundMoney(totalVendido / done.length) : 0,
    vendidoHoje: roundMoney(hoje.reduce((sum, venda) => sum + venda.total, 0)),
    vendasHoje: hoje.length,
    vendidoMes: roundMoney(mes.reduce((sum, venda) => sum + venda.total, 0)),
    totalClientes: clientes.length,
    totalProdutos: produtos.length,
    unidadesEstoque: produtos.reduce((sum, produto) => sum + produto.estoque, 0),
    valorEstoque: roundMoney(
      produtos.reduce((sum, produto) => sum + produto.estoque * produto.preco, 0),
    ),
  };
}

/** Série dos últimos N dias (incluindo hoje), para o gráfico do dashboard. */
export function salesByDay(vendas, days = 7, now = new Date()) {
  const done = completedSales(vendas);
  return Array.from({ length: days }, (_, index) => {
    const day = new Date(now);
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (days - 1 - index));
    const daySales = done.filter((venda) => sameDay(new Date(venda.data), day));
    return {
      data: day.toISOString(),
      total: roundMoney(daySales.reduce((sum, venda) => sum + venda.total, 0)),
      quantidade: daySales.length,
    };
  });
}

export function topProducts(vendas, limit = 5) {
  const byProduct = new Map();
  for (const venda of completedSales(vendas)) {
    for (const item of venda.itens) {
      const current = byProduct.get(item.produtoId) ?? {
        produtoId: item.produtoId,
        nome: item.nome,
        quantidade: 0,
        receita: 0,
      };
      current.quantidade += item.quantidade;
      current.receita = roundMoney(current.receita + item.preco * item.quantidade);
      byProduct.set(item.produtoId, current);
    }
  }
  return [...byProduct.values()]
    .sort((a, b) => b.receita - a.receita)
    .slice(0, limit);
}

export function paymentBreakdown(vendas) {
  const byMethod = new Map();
  for (const venda of completedSales(vendas)) {
    const current = byMethod.get(venda.pagamento) ?? {
      pagamento: venda.pagamento,
      quantidade: 0,
      total: 0,
    };
    current.quantidade += 1;
    current.total = roundMoney(current.total + venda.total);
    byMethod.set(venda.pagamento, current);
  }
  return [...byMethod.values()].sort((a, b) => b.total - a.total);
}

export function lowStock(produtos) {
  return produtos
    .filter((produto) => produto.estoque <= produto.estoqueMinimo)
    .sort((a, b) => a.estoque - b.estoque);
}

export function customerTotals(vendas) {
  const byCustomer = new Map();
  for (const venda of completedSales(vendas)) {
    if (!venda.clienteId) continue;
    const current = byCustomer.get(venda.clienteId) ?? { compras: 0, total: 0 };
    current.compras += 1;
    current.total = roundMoney(current.total + venda.total);
    byCustomer.set(venda.clienteId, current);
  }
  return byCustomer;
}

function csvCell(value) {
  const text = String(value ?? "");
  return /[";\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** CSV em pt-BR (separador ; e decimal com vírgula), pronto para planilha. */
export function salesToCsv(vendas) {
  const header = [
    "Numero",
    "Data",
    "Cliente",
    "Itens",
    "Subtotal",
    "Desconto",
    "Total",
    "Pagamento",
    "Status",
  ];
  const rows = vendas.map((venda) => [
    venda.numero,
    new Date(venda.data).toLocaleString("pt-BR"),
    venda.clienteNome,
    venda.itens.map((item) => `${item.quantidade}x ${item.nome}`).join(" | "),
    venda.subtotal.toFixed(2).replace(".", ","),
    venda.desconto.toFixed(2).replace(".", ","),
    venda.total.toFixed(2).replace(".", ","),
    venda.pagamento,
    venda.status,
  ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(";")).join("\n");
}
