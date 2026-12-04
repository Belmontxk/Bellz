# 🛒 Loja Bellz — site de vendas

A loja virtual da Bellz. Endereço: `/loja/`.

> ⚠ **Hoje é uma loja de demonstração.** Todas as páginas e o carrinho funcionam, mas **nenhum pagamento é processado** e nada é enviado para servidor. Uma faixa amarela no topo avisa isso. Preços, frete, medidas e alguns textos são **provisórios** (procure `PROVISÓRIO` no código).

---

## Páginas

| Página | Endereço | O que tem |
|---|---|---|
| **Vitrine** | `index.html` | Banner deslizante com 4 destaques, atalhos por categoria, busca, filtros (categoria, anime, tamanho, preço), ordenação e a grade de produtos |
| **Produto** | `produto.html#<id>` | Imagens de costas, frente e detalhe, troca de cor, tamanho com guia de medidas, quantidade, favoritar, frete por CEP, descrição, cuidados e "Combina com" |
| **Sacola** | `carrinho.html` | Itens, quantidades, barra "faltam R$ X para o frete grátis", frete, cupom e resumo |
| **Checkout** | `checkout.html` | 3 etapas: seus dados → entrega → pagamento (Pix, cartão ou boleto). **Não pede número de cartão** |
| **Pedido confirmado** | `pedido.html#<número>` | Número do pedido, andamento e resumo |
| **Minha conta** | `conta.html` | Entrar ou criar conta (demonstração), meus pedidos (`#pedidos`), favoritos (`#favoritos`) |
| **Ajuda** | `ajuda.html` | Guia de tamanhos, envio, trocas, pagamento, perguntas frequentes e contato |

Além disso, toda página tem a **sacola lateral** (abre ao adicionar um produto ou pelo ícone da sacola) e avisos rápidos no rodapé da tela.

### Links diretos da vitrine

| Link | Abre |
|---|---|
| `index.html#camisetas` | Só camisetas |
| `index.html#bones` | Só bonés |
| `index.html#moletons` | Só moletons |
| `index.html#novidades` | Produtos marcados como novos |
| `index.html#busca` | Vai direto para o campo de busca |

---

## Arquivos

```
loja/
├── *.html             Uma página por arquivo (estrutura fixa)
├── css/loja.css       Estilos só da loja
└── js/
    ├── produtos.js    📦 DADOS: produtos, preços, categorias, frete grátis, cupons
    ├── medidas.js     📏 DADOS: tabelas de medidas
    ├── loja.js        ⚙️ NÚCLEO: topo, rodapé, sacola, favoritos, pedidos, frete, cards
    ├── vitrine.js     Página: vitrine (busca, filtros e grade)
    ├── banner.js      Página: vitrine (banner deslizante)
    ├── produto.js     Página: produto
    ├── carrinho.js    Página: sacola
    ├── checkout.js    Página: checkout
    └── conta.js       Página: minha conta
```

(`pedido.html` e `ajuda.html` têm um script curto no próprio arquivo.)

### Ordem dos scripts em toda página

```html
<script src="../compartilhado/js/catalogo.js"></script>  <!-- 1. estampas, cores, bonés -->
<script src="../compartilhado/js/tee.js"></script>       <!-- 2. desenho da camiseta -->
<script src="js/produtos.js"></script>                   <!-- 3. monta os produtos da loja -->
<script src="js/medidas.js"></script>                    <!--    (só produto e ajuda) -->
<script src="js/loja.js"></script>                       <!-- 4. núcleo: topo, sacola… -->
<script src="js/<pagina>.js"></script>                   <!-- 5. a página -->
```

A ordem importa: cada arquivo usa o que os anteriores criaram.

### Banner deslizante da vitrine
O topo da vitrine tem 4 destaques lado a lado que deslizam para a esquerda a cada 6 segundos: **Drop 01**, **Bonés em 15 cores**, **Moletom da casa** e **Drop 02 em breve** (com contagem regressiva).

- **Textos, botões e fotos:** cada destaque é um `<div class="slide">` em `index.html`. A cor de cada um vem de `--c` (título e chamada) e `--brilho` (luz atrás da imagem), no `style` do próprio slide.
- **Camisetas do banner, cores do boné e camisetas borradas do Drop 02:** `js/banner.js`, no começo do arquivo.
- **Tempo de cada destaque:** `TEMPO` em `js/banner.js`.
- **Data do Drop 02:** `DROP02_EM` em `js/produtos.js` (**PROVISÓRIO**).
- **Adicionar ou tirar um destaque:** copie ou apague um `<div class="slide">` e ajuste o "1 de 4" do `aria-label` de cada um. Bolinhas e contador se ajustam sozinhos.
- O botão "Quero saber" leva ao cadastro de e-mail do rodapé.
- Dá para arrastar com o mouse ou o dedo. Ele para ao passar o mouse, com o foco do teclado dentro e no botão de pausa. Se as animações do site estiverem desligadas (botão "Pausar animações" no rodapé), o banner fica parado; dá play pelo botão dele, e aí a troca é sem deslize.

### Topo e rodapé
Não estão escritos em cada HTML. Toda página tem `<div id="topo-loja"></div>` e `<div id="rodape-loja"></div>`, e o `loja.js` preenche os dois. **Para mudar o menu ou o rodapé, edite `montarTopo` e `montarRodape` em `js/loja.js`.** Muda em todas as páginas de uma vez.

### Criar uma página nova
1. Copie `ajuda.html` (a mais simples) e troque o `<title>`, o `data-pagina` do `<body>` e o conteúdo do `<main>`.
2. Se precisar de lógica, crie `js/<nome>.js` e inclua depois do `loja.js`.
3. Adicione o link no menu ou no rodapé (`js/loja.js`).

---

## Produtos

### De onde vêm
`js/produtos.js` monta a lista a partir do catálogo compartilhado (`../compartilhado/js/catalogo.js`):

- **Cada estampa do catálogo vira uma camiseta automaticamente**, com o preço padrão de camiseta.
- Os produtos que não são estampa (camiseta de logo, boné, moletom) ficam na lista `extras`.

### Adicionar uma camiseta com estampa nova
Siga [compartilhado/README.md → Adicionar uma estampa](../compartilhado/README.md#adicionar-uma-estampa). Ela aparece na loja (e na landing) sozinha.

### Adicionar outro tipo de produto
Acrescente um objeto em `extras`, dentro de `js/produtos.js`:

```js
{
  id: "moletom-estampa-x",            // único, só letras minúsculas, números e hífen (vira o link produto.html#id)
  nome: "Moletom Estampa X",           // nome completo
  nomeCurto: "Estampa X",              // nome no card
  categoria: "moletons",               // "camisetas" | "bones" | "moletons"
  universo: "Bellz",                   // anime/franquia (aparece no filtro)
  tipo: "foto",                        // "tee" (camiseta com estampa) | "tee-logo" | "bone" | "foto"
  foto: "compartilhado/img/fotos/arquivo.webp", // só para tipo "foto"
  preco: 199.9,
  precoDe: null,                       // preço antigo, se estiver em promoção
  cores: ["preto"],                    // ids de compartilhado/js/catalogo.js
  corPadrao: "preto",
  tamanhos: ["P", "M", "G", "GG"],
  novo: true,                          // selo "Novo"
  descricao: "Texto da página do produto.",
  detalhes: ["Item 1", "Item 2"],
  cuidados: ["Item 1", "Item 2"],
}
```

### Promoção e novidades
No topo de `js/produtos.js`:
- `NOVAS`: ids que ganham o selo **Novo**
- `PROMO`: `{ id: precoAntigo }`. O card mostra o preço riscado e a % de desconto.

### Categoria nova
Adicione em `CATEGORIAS` (fim de `js/produtos.js`), e ela aparece nos filtros. Para entrar no menu, adicione o link em `montarTopo` (`js/loja.js`).

---

## Regras de negócio (todas provisórias)

| O quê | Valor atual | Onde mudar |
|---|---|---|
| Preço camiseta / camiseta logo / boné / moletom | R$ 89,90 / 69,90 / 79,90 / 199,90 | `PRECO` em `js/produtos.js` |
| Frete grátis acima de | R$ 299 | `FRETE_GRATIS_ACIMA` em `js/produtos.js` |
| Frete por região do CEP | tabela `REGIOES` | `js/loja.js` |
| Cupom de teste | `BELLZ10` = 10% | `CUPONS` em `js/produtos.js` |
| Desconto no Pix | 5% | `DESCONTO_PIX` em `js/produto.js` e `js/checkout.js` |
| Parcelamento | 3x sem juros | `parcelas` em `js/loja.js` e texto em `checkout.html` |
| Medidas | tabela de exemplo | `js/medidas.js` |
| Trocas, prazos, FAQ | textos de exemplo | `ajuda.html` |

---

## O que fica salvo e onde

Não há servidor: tudo fica no **navegador de quem visita** (`localStorage`, com o prefixo `bellz:`).

| Chave | Conteúdo |
|---|---|
| `bellz:sacola` | Itens da sacola (`id`, `cor`, `tamanho`, `qtd`) |
| `bellz:favoritos` | Lista de ids favoritados |
| `bellz:pedidos` | Últimos 20 pedidos de demonstração (nome, itens, totais, cidade/UF) |
| `bellz:conta` | Nome e e-mail da conta de demonstração (**a senha não é guardada**) |

O CEP, o frete e o cupom escolhidos na sacola passam para o checkout pelo `sessionStorage` (`bellz:checkout`).

**Para zerar tudo durante os testes:** no navegador, abra as ferramentas de desenvolvedor (F12) → *Application* → *Local Storage* → apague as chaves `bellz:*`.

---

## Para virar uma loja de verdade

O que falta, em ordem sugerida:

1. **Definir preços, medidas, frete e políticas** e trocar os valores provisórios.
2. **Escolher como cobrar.** Os caminhos mais comuns:
   - **Plataforma pronta** (Nuvemshop, Shopify, Loja Integrada…): estoque, pagamento e frete já resolvidos. O visual desta loja pode servir de base para o tema.
   - **Link de pagamento** (Mercado Pago, PagSeguro, Stripe Payment Links): o checkout vira um botão que leva ao pagamento do provedor. Mais simples, mas o estoque fica manual.
   - **Integração própria** (Mercado Pago / Stripe / Pagar.me com um backend, por exemplo Supabase): mais controle, mais trabalho.
3. **Nunca colete dados de cartão num formulário do site.** Quem coleta é sempre o provedor de pagamento, pela página ou pelo componente dele.
4. **Estoque e pedidos** precisam de um banco de dados. Hoje os pedidos só existem no navegador de quem comprou.
5. **Frete real:** integração com Correios ou Melhor Envio.
6. Trocar os textos de demonstração: faixa amarela (`montarTopo` em `js/loja.js`), aviso do checkout (`checkout.html`), confirmação (`pedido.html`) e a nota da conta (`conta.html`).
