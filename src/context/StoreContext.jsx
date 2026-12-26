import { useCallback, useEffect, useMemo, useState } from "react";
import { StoreContext } from "./store.js";
import {
  applySaleToStock,
  buildSale,
  revertSaleFromStock,
  validateCart,
} from "../lib/sales.js";
import { demoState, emptyState } from "../lib/seed.js";

const STORAGE_KEY = "sistema-vendas:v1";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return demoState();
    const parsed = JSON.parse(raw);
    if (
      !Array.isArray(parsed.produtos) ||
      !Array.isArray(parsed.clientes) ||
      !Array.isArray(parsed.vendas)
    ) {
      return demoState();
    }
    return { proximoNumero: 1001, ...parsed };
  } catch {
    return demoState();
  }
}

function newId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Armazenamento indisponível (modo privado etc.): o sistema
      // continua funcionando em memória durante a sessão.
    }
  }, [state]);

  const saveProduto = useCallback((produto) => {
    setState((current) => {
      if (produto.id) {
        return {
          ...current,
          produtos: current.produtos.map((p) => (p.id === produto.id ? produto : p)),
        };
      }
      return {
        ...current,
        produtos: [{ ...produto, id: newId("prod") }, ...current.produtos],
      };
    });
  }, []);

  const deleteProduto = useCallback((id) => {
    setState((current) => ({
      ...current,
      produtos: current.produtos.filter((p) => p.id !== id),
    }));
  }, []);

  const saveCliente = useCallback((cliente) => {
    setState((current) => {
      if (cliente.id) {
        return {
          ...current,
          clientes: current.clientes.map((c) => (c.id === cliente.id ? cliente : c)),
        };
      }
      return {
        ...current,
        clientes: [{ ...cliente, id: newId("cli") }, ...current.clientes],
      };
    });
  }, []);

  const deleteCliente = useCallback((id) => {
    setState((current) => ({
      ...current,
      clientes: current.clientes.filter((c) => c.id !== id),
    }));
  }, []);

  /** Retorna { venda } em caso de sucesso ou { errors } se o carrinho for inválido. */
  const createVenda = useCallback(
    ({ cart, clienteId, pagamento, descontoPct }) => {
      const errors = validateCart(cart);
      if (errors.length) return { errors };
      const cliente = state.clientes.find((c) => c.id === clienteId) ?? null;
      const venda = buildSale({
        cart,
        cliente,
        pagamento,
        descontoPct,
        numero: state.proximoNumero,
      });
      setState((current) => ({
        ...current,
        produtos: applySaleToStock(current.produtos, venda),
        vendas: [venda, ...current.vendas],
        proximoNumero: current.proximoNumero + 1,
      }));
      return { venda };
    },
    [state.clientes, state.proximoNumero],
  );

  const cancelVenda = useCallback((id) => {
    setState((current) => {
      const venda = current.vendas.find((v) => v.id === id);
      if (!venda || venda.status === "cancelada") return current;
      return {
        ...current,
        produtos: revertSaleFromStock(current.produtos, venda),
        vendas: current.vendas.map((v) =>
          v.id === id ? { ...v, status: "cancelada" } : v,
        ),
      };
    });
  }, []);

  const resetDemo = useCallback(() => setState(demoState()), []);
  const clearAll = useCallback(() => setState(emptyState()), []);

  const value = useMemo(
    () => ({
      ...state,
      saveProduto,
      deleteProduto,
      saveCliente,
      deleteCliente,
      createVenda,
      cancelVenda,
      resetDemo,
      clearAll,
    }),
    [
      state,
      saveProduto,
      deleteProduto,
      saveCliente,
      deleteCliente,
      createVenda,
      cancelVenda,
      resetDemo,
      clearAll,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

