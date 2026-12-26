import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatMoney, parseMoneyInput } from "../src/lib/format.js";

describe("formatMoney", () => {
  it("formata em real", () => {
    assert.match(formatMoney(1234.5), /R\$\s?1\.234,50/);
    assert.match(formatMoney(0), /R\$\s?0,00/);
  });
});

describe("parseMoneyInput", () => {
  it("aceita vírgula decimal e separador de milhar", () => {
    assert.equal(parseMoneyInput("249,90"), 249.9);
    assert.equal(parseMoneyInput("1.199,90"), 1199.9);
    assert.equal(parseMoneyInput("R$ 89,90"), 89.9);
  });

  it("retorna zero para entrada inválida", () => {
    assert.equal(parseMoneyInput(""), 0);
    assert.equal(parseMoneyInput("abc"), 0);
  });
});
