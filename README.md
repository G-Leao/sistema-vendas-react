# Balcão — Sistema de Vendas

Sistema de vendas para pequenas lojas, feito em **React + Vite**: ponto de
venda com carrinho, cadastro de produtos e clientes, controle de estoque,
dashboard e relatórios — tudo rodando no navegador, sem servidor.

> Na primeira visita o sistema abre com **dados de demonstração** (produtos,
> clientes e vendas dos últimos dias) para você explorar sem cadastrar nada.
> Em **Relatórios** dá para restaurar a demonstração ou limpar tudo e começar
> do zero.

## O que funciona

- **Caixa do dia (Dashboard)** — folha do livro-caixa com o que entrou hoje,
  fichas de mês/clientes/estoque, fita de vendas dos últimos 7 dias, alertas
  de reposição e últimos cupons lançados. Todos os números vêm dos dados
  reais do sistema.
- **Ponto de venda (Vendas)** — busca de produtos, carrinho com quantidades,
  cliente opcional (ou "Consumidor final"), forma de pagamento
  (Pix, cartões, dinheiro, boleto), desconto percentual, subtotal/total no
  cupom e **baixa automática de estoque** ao finalizar. Venda cancelada
  devolve os itens ao estoque.
- **Produtos** — cadastro completo (nome, SKU, categoria, preço, custo,
  estoque e estoque mínimo), busca, margem calculada e selo de estoque baixo.
- **Clientes** — cadastro com telefone e e-mail, busca e histórico resumido
  (número de compras e total já comprado).
- **Relatórios** — receita total, ticket médio, ranking de produtos que mais
  vendem, total por forma de pagamento e **exportação das vendas em CSV**
  (formato pt-BR, pronto para Excel/Google Planilhas).
- **Persistência local** — produtos, clientes e vendas ficam salvos no
  `localStorage` do navegador e sobrevivem ao fechar a aba.
- **Identidade "Balcão"** — caixa registradora antiga + livro-caixa de
  papelaria: papel creme pautado, verde-garrafa, latão e carimbo vermelho,
  navegação em teclas físicas, produtos como etiquetas de preço com ilhós e
  cupom térmico serrilhado com código de barras. Sem emoji, só ícones Lucide.
- **UX de balcão** — tecla `/` pula para a busca no ponto de venda, ações
  destrutivas pedem confirmação em dois toques, toda ação devolve feedback
  visível e os estados vazios explicam o próximo passo.
- **Responsivo** — no celular a navegação vira teclado fixo embaixo e o
  total do cupom fica numa barra sempre à mão durante a venda.

## Stack

- React 19 + React Router 7
- Vite 8
- Lucide (ícones)
- CSS puro com variáveis (sem framework de UI)
- Testes com o runner nativo do Node (`node --test`), sem dependência extra

As regras de negócio (totais, desconto, validação de estoque, baixa e
devolução, resumos, ranking, CSV) vivem em funções puras em
[`src/lib/sales.js`](src/lib/sales.js) e são cobertas por testes em
[`tests/`](tests/).

## Como rodar

Pré-requisito: Node.js 20+.

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173`.

## Scripts

| Comando         | O que faz                                      |
| --------------- | ---------------------------------------------- |
| `npm run dev`   | Servidor de desenvolvimento                    |
| `npm run build` | Build de produção em `dist/`                   |
| `npm run preview` | Pré-visualiza o build                        |
| `npm run lint`  | ESLint                                         |
| `npm test`      | Testes das regras de negócio                   |
| `npm run check` | Lint + testes + build                          |

## Estrutura

```
src/
  Components/   Sidebar, Header e Button
  Pages/        Dashboard, Vendas, Produtos, Clientes e Relatórios
  Styles/       tokens globais e layout
  context/      estado global + persistência em localStorage
  lib/          regras de negócio puras, formatação e dados de demonstração
tests/          testes das regras de negócio e da formatação
```

## Limitações (honestas)

- É um sistema **local, de um único navegador**: não há login, backend nem
  sincronização entre dispositivos. Limpar os dados do navegador apaga o
  histórico — exporte o CSV de tempos em tempos.
- Não emite nota fiscal nem integra com meios de pagamento; a forma de
  pagamento é apenas registrada na venda.

## Próximos passos

- Backend com autenticação e banco de dados (multiusuário)
- Impressão do cupom da venda
- Contas a receber para vendas no boleto/fiadas

## Licença

[MIT](LICENSE) © Gustavo Leão Mota
