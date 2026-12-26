import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applySaleToStock,
  buildSale,
  calcTotals,
  customerTotals,
  lowStock,
  paymentBreakdown,
  revertSaleFromStock,
  salesByDay,
  salesToCsv,
  summarize,
  topProducts,
  validateCart,
} from "../src/lib/sales.js";
import { demoState } from "../src/lib/seed.js";

const fone = { id: "p1", nome: "Fone", sku: "ELE-001", preco: 100, estoque: 5, estoqueMinimo: 2 };
const mouse = { id: "p2", nome: "Mouse", sku: "ELE-002", preco: 50.5, estoque: 1, estoqueMinimo: 3 };

describe("carrinho e totais", () => {
  it("soma subtotal, desconto e total com arredondamento", () => {
    const totais = calcTotals(
      [
        { produto: fone, quantidade: 2 },
        { produto: mouse, quantidade: 1 },
      ],
      10,
    );
    assert.deepEqual(totais, {
      subtotal: 250.5,
      descontoPct: 10,
      desconto: 25.05,
      total: 225.45,
    });
  });

  it("limita o desconto entre 0 e 100%", () => {
    assert.equal(calcTotals([{ produto: fone, quantidade: 1 }], 150).total, 0);
    assert.equal(calcTotals([{ produto: fone, quantidade: 1 }], -5).desconto, 0);
  });

  it("rejeita carrinho vazio e quantidade acima do estoque", () => {
    assert.equal(validateCart([]).length, 1);
    const erros = validateCart([{ produto: mouse, quantidade: 3 }]);
    assert.match(erros[0], /estoque de 1/);
    assert.deepEqual(validateCart([{ produto: fone, quantidade: 2 }]), []);
  });
});

describe("venda e estoque", () => {
  const venda = buildSale({
    cart: [{ produto: fone, quantidade: 2 }],
    cliente: { id: "c1", nome: "Mariana" },
    pagamento: "Pix",
    numero: 1001,
    data: new Date("2026-12-26T10:00:00"),
  });

  it("registra snapshot do item e do cliente", () => {
    assert.equal(venda.numero, 1001);
    assert.equal(venda.clienteNome, "Mariana");
    assert.deepEqual(venda.itens, [
      { produtoId: "p1", nome: "Fone", sku: "ELE-001", preco: 100, quantidade: 2 },
    ]);
    assert.equal(venda.status, "concluida");
  });

  it("baixa o estoque na venda e devolve no cancelamento", () => {
    const depois = applySaleToStock([fone, mouse], venda);
    assert.equal(depois[0].estoque, 3);
    assert.equal(depois[1].estoque, 1);
    const revertido = revertSaleFromStock(depois, venda);
    assert.equal(revertido[0].estoque, 5);
  });

  it("usa Consumidor final sem cliente", () => {
    const semCliente = buildSale({
      cart: [{ produto: fone, quantidade: 1 }],
      cliente: null,
      pagamento: "Dinheiro",
      numero: 1002,
    });
    assert.equal(semCliente.clienteNome, "Consumidor final");
    assert.equal(semCliente.clienteId, null);
  });
});

describe("relatórios", () => {
  const estado = demoState();

  it("resume apenas vendas concluídas", () => {
    const comCancelada = [
      ...estado.vendas,
      { ...estado.vendas[0], id: "x", status: "cancelada", total: 9999 },
    ];
    const resumo = summarize(comCancelada, estado.produtos, estado.clientes);
    assert.equal(resumo.vendasConcluidas, estado.vendas.length);
    assert.ok(resumo.totalVendido < 9999);
    assert.equal(resumo.totalClientes, 4);
    assert.ok(resumo.ticketMedio > 0);
  });

  it("monta a série dos últimos 7 dias", () => {
    const serie = salesByDay(estado.vendas, 7);
    assert.equal(serie.length, 7);
    assert.ok(serie.at(-1).total > 0); // há vendas hoje no seed
  });

  it("ranqueia produtos e formas de pagamento", () => {
    const melhores = topProducts(estado.vendas, 3);
    assert.ok(melhores.length <= 3);
    assert.ok(melhores[0].receita >= melhores.at(-1).receita);
    const pagamentos = paymentBreakdown(estado.vendas);
    assert.ok(pagamentos.some((item) => item.pagamento === "Pix"));
  });

  it("aponta estoque baixo e total por cliente", () => {
    const baixos = lowStock(estado.produtos).map((produto) => produto.id);
    assert.ok(baixos.includes("prod-5"));
    assert.ok(baixos.includes("prod-8"));
    const totais = customerTotals(estado.vendas);
    assert.equal(totais.get("cli-1").compras, 2);
  });

  it("exporta CSV pt-BR com cabeçalho e uma linha por venda", () => {
    const csv = salesToCsv(estado.vendas);
    const linhas = csv.split("\n");
    assert.equal(linhas.length, estado.vendas.length + 1);
    assert.match(linhas[0], /Numero;Data;Cliente/);
    assert.match(linhas[1], /1001/);
  });
});
