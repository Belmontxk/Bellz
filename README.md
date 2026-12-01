# Bellz

Site da Bellz: streetwear com estampas de anime, games e cultura pop.
*Criado por geeks, feito pra quem é livre.*

O site tem duas partes, ambas em HTML, CSS e JS puros, sem build e sem dependências:

- **Landing page** (`index.html`): a apresentação do Drop 01, com o visual grafite.
- **Loja** (`loja/`): vitrine, produto, sacola, checkout, conta e ajuda. **É uma loja de demonstração:** o carrinho funciona, mas nenhum pagamento é processado.

Para ver no computador, sirva a pasta (abrir o arquivo direto também funciona, menos o vídeo em alguns navegadores):

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## Seções

| Seção | O que tem |
|---|---|
| Hero | Foto do ensaio, título "É street geek na veia." e as chamadas principais |
| Filme | Vídeo do Drop 01 numa moldura de celular. Toca sem som quando aparece; o botão de play liga o som desde o começo |
| Coleção | 16 estampas com filtro por universo. Ao tocar numa estampa abre um modal com a camiseta em 5 cores e os tamanhos |
| Bonés | Os 15 bonés com seletor de cor |
| Lookbook | Fotos do Ensaio Bellz |
| Manifesto | História, missão, visão e valores, com textos do manual da marca |
| Logo em cores | O logo trocando entre as 16 cores da paleta |
| Contato | Instagram, WhatsApp e e-mail (**links ainda em `#`**) |

## Loja (`loja/`)

| Página | O que tem |
|---|---|
| `index.html` | Vitrine: destaque do drop, atalhos de categoria, busca, filtros (categoria, universo, tamanho, preço) e ordenação. Links diretos: `#camisetas`, `#bones`, `#moletons`, `#novidades`, `#busca` |
| `produto.html#<id>` | Produto: fotos de costas, frente e detalhe, troca de cor, tamanho com guia de medidas, quantidade, favoritar, frete simulado por CEP, descrição e relacionados |
| `carrinho.html` | Sacola: quantidades, barra de frete grátis, frete por CEP, cupom e resumo. Também existe a sacola lateral, que abre ao adicionar um produto |
| `checkout.html` | Checkout em 3 etapas: dados, entrega e pagamento (Pix, cartão ou boleto). **Não pede número de cartão** e avisa que nada é cobrado |
| `pedido.html#<número>` | Pedido confirmado, com o andamento do pedido |
| `conta.html` | Entrar ou criar conta (demonstração), meus pedidos e favoritos |
| `ajuda.html` | Guia de tamanhos, envio, trocas, pagamento, perguntas frequentes e contato |

Sacola, favoritos, conta e pedidos ficam salvos só no navegador de quem visita (`localStorage`). Não existe servidor.

**Cupom de demonstração:** `BELLZ10` (10% de desconto).

## Estrutura

```
index.html
assets/
  css/style.css        estilos e tokens da marca (paleta, fontes)
  js/catalogo.js       dados: estampas, cores de camiseta e bonés
  js/main.js           interações (filtros, modal, bonés, menu)
  img/estampas/        PNGs das "Estampas Finais" convertidos para WebP
  img/fotos/           Ensaio Bellz
  img/bones/           bonés nas 15 cores
  img/marca/           logo, favicons e imagem de compartilhamento
  video/               filme do Drop 01 (MP4 comprimido) e a imagem de capa
  js/tee.js            desenho da camiseta em SVG (usado pela landing page e pela loja)
loja/
  *.html               páginas da loja
  css/loja.css         estilos da loja (usa os tokens de assets/css/style.css)
  js/produtos.js       catálogo da loja: preços, categorias, tamanhos, textos
  js/medidas.js        tabelas de medidas
  js/loja.js           topo, rodapé, sacola, favoritos, frete simulado, cards
  js/<página>.js       lógica de cada página
```

## Como adicionar uma estampa

1. Pegue o PNG transparente em *Estampas Finais* no Drive.
2. Converta para WebP com uns 1100 px de altura e salve em `assets/img/estampas/<id>.webp`.
3. Adicione uma linha em `assets/js/catalogo.js`:

   ```js
   { id: "<id>", nome: "Nome da estampa", universo: "Nome do anime", cor: "preto" },
   ```

O filtro por universo é gerado automaticamente, e a estampa entra sozinha na loja como camiseta, com o preço padrão de `loja/js/produtos.js`.

## Identidade visual

Tudo segue o manual da marca:

- **Logo** sempre sobre fundo escuro, na cor principal `#E25525`. O arquivo `logo-bellz.png` é branco com transparência e o CSS pinta ele de qualquer cor (`.logo-mask`).
- **Paleta** com as 16 cores do manual, em variáveis CSS no topo do `style.css`.
- **Tipografia:** Montserrat nos textos, Bebas Neue nos títulos e Permanent Marker nos detalhes "spray".

## Pendências para o time

- [ ] Links de Instagram, WhatsApp e e-mail (procure `data-placeholder` no `index.html` e em `loja/ajuda.html`)
- [ ] **Preços** (`loja/js/produtos.js`), parcelamento e desconto do Pix (marcados como `PROVISÓRIO`)
- [ ] **Textos de tecido e cuidados** e **tabela de medidas** (`loja/js/produtos.js` e `loja/js/medidas.js`)
- [ ] **Frete**: hoje é uma simulação por região do CEP (`opcoesFrete` em `loja/js/loja.js`)
- [ ] **Regras de troca e prazos** em `loja/ajuda.html`
- [ ] **Pagamento real** (Mercado Pago, Stripe, Pagar.me…). Os dados de pagamento devem ser coletados pelo próprio provedor, nunca por um formulário do site
- [ ] Estoque, cadastro de clientes e pedidos de verdade precisam de um servidor ou de uma plataforma de e-commerce
- [ ] Domínio e hospedagem (a parte estática funciona direto no GitHub Pages)
