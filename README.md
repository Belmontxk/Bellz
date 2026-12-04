# Bellz

Site da **Bellz**, marca de streetwear com estampas de anime, games e cultura pop.
*Criado por geeks, feito pra quem é livre.*

O repositório tem **dois sites separados** que dividem a mesma identidade visual:

| | O que é | Pasta | Documentação |
|---|---|---|---|
| 🎨 **Landing page** | Apresentação do Drop 01: visual grafite, vídeo, coleção, lookbook e manifesto. Serve para mostrar a marca. | [`landing/`](landing/) | [landing/README.md](landing/README.md) |
| 🛒 **Loja (site de vendas)** | Vitrine, página de produto, sacola, checkout, conta e ajuda. Serve para vender. **Hoje é uma demonstração:** o carrinho funciona, mas nenhum pagamento é processado. | [`loja/`](loja/) | [loja/README.md](loja/README.md) |
| 🧩 **Compartilhado** | O que os dois usam: cores, fontes, logo, botões, imagens das estampas, bonés e fotos, catálogo e o desenho da camiseta. | [`compartilhado/`](compartilhado/) | [compartilhado/README.md](compartilhado/README.md) |

Quem vai mexer no código: leia o **[guia de contribuição](CONTRIBUINDO.md)** antes.

---

## Mapa do repositório

```
Bellz/
├── index.html               Entrada do site: abre a landing page automaticamente
├── README.md                Este arquivo
├── CONTRIBUINDO.md          Como o time trabalha junto (git, regras, checklist)
│
├── landing/                 🎨 LANDING PAGE
│   ├── index.html           A página inteira
│   ├── css/landing.css      Estilos e animações só da landing
│   ├── js/landing.js        Interações: spray, modal, bonés, vídeo, animações
│   └── video/               Filme do Drop 01 e a imagem de capa
│
├── loja/                    🛒 SITE DE VENDAS
│   ├── index.html           Vitrine
│   ├── produto.html         Página de produto (produto.html#id)
│   ├── carrinho.html        Sacola
│   ├── checkout.html        Finalizar compra
│   ├── pedido.html          Pedido confirmado
│   ├── conta.html           Minha conta, pedidos e favoritos
│   ├── ajuda.html           Central de ajuda
│   ├── css/loja.css         Estilos só da loja
│   └── js/                  Dados (produtos, medidas) e lógica de cada página
│
└── compartilhado/           🧩 USADO PELOS DOIS
    ├── css/base.css         Identidade: cores, fontes, botões, topo, rodapé, camiseta
    ├── js/catalogo.js       Lista das estampas, cores de camiseta e bonés
    ├── js/tee.js            Desenho da camiseta em SVG
    └── img/                 estampas/ · bones/ · fotos/ · marca/
```

**Regra de ouro:** o que está em `landing/` só afeta a landing, o que está em `loja/` só afeta a loja e o que está em `compartilhado/` afeta **os dois**. Se mexer no compartilhado, confira as duas partes.

---

## Ver o site no seu computador

O site é feito só de HTML, CSS e JavaScript puros. **Não precisa instalar nada nem rodar build.**

```bash
git clone https://github.com/Belmontxk/Bellz.git
cd Bellz
python3 -m http.server 8000
```

Depois abra no navegador:

| Endereço | O que abre |
|---|---|
| http://localhost:8000 | Entrada (vai para a landing page) |
| http://localhost:8000/landing/ | Landing page |
| http://localhost:8000/loja/ | Loja |

> Abrir o arquivo `.html` direto com dois cliques também funciona na maior parte do tempo, mas alguns navegadores bloqueiam o vídeo e o `localStorage` assim. Prefira o servidor acima.
> Sem Python? Use a extensão **Live Server** do VS Code, ou `npx serve .`

---

## Onde mudar o quê

| Quero mudar… | Arquivo |
|---|---|
| Uma cor da marca, fonte ou tamanho padrão | `compartilhado/css/base.css` (bloco `:root` no topo) |
| Adicionar uma estampa nova (aparece na landing **e** na loja) | `compartilhado/js/catalogo.js` + imagem em `compartilhado/img/estampas/` |
| Preço, descrição ou tamanhos de um produto | `loja/js/produtos.js` |
| Tabela de medidas | `loja/js/medidas.js` |
| Regra de frete (simulada) | `opcoesFrete` em `loja/js/loja.js` |
| Menu e rodapé da loja | `montarTopo` e `montarRodape` em `loja/js/loja.js` |
| Destaques do banner deslizante da vitrine | slides em `loja/index.html` + `loja/js/banner.js` |
| Textos de envio, trocas e perguntas frequentes | `loja/ajuda.html` |
| Textos da landing (hero, manifesto, valores) | `landing/index.html` |
| Animações da landing | `landing/css/landing.css` (seção "GRAFITE") e `landing/js/landing.js` |
| O vídeo da landing | `landing/video/` (ver [landing/README.md](landing/README.md#vídeo)) |
| Qual página abre primeiro | `index.html` da raiz |

---

## Publicar na internet (GitHub Pages)

O site funciona no GitHub Pages sem configuração extra:

1. No GitHub, vá em **Settings → Pages**.
2. Em **Branch**, escolha `main` e a pasta `/ (root)`. Salve.
3. Em 1 ou 2 minutos o site fica no ar em `https://belmontxk.github.io/Bellz/`.
   - A landing page abre em `…/Bellz/` (que redireciona para `…/Bellz/landing/`)
   - A loja fica em `…/Bellz/loja/`

Cada `git push` na `main` atualiza o site automaticamente.

---

## Situação atual e pendências

**Pronto:** landing page completa, loja com todas as páginas e fluxo de compra de demonstração, identidade visual do manual da marca aplicada nos dois.

**Falta decidir ou fazer** (detalhes em cada README):

- [ ] Contatos oficiais: Instagram, WhatsApp e e-mail (`data-placeholder` em `landing/index.html` e `loja/ajuda.html`)
- [ ] Preços, parcelamento e desconto do Pix (`loja/js/produtos.js`, marcados como `PROVISÓRIO`)
- [ ] Data do Drop 02 na contagem do banner da loja (`DROP02_EM` em `loja/js/produtos.js`)
- [ ] Medidas reais, textos de tecido e cuidados, regras de troca e prazos
- [ ] Frete real (hoje é uma simulação pela região do CEP)
- [ ] Pagamento real (Mercado Pago, Stripe, Pagar.me…), estoque e pedidos de verdade: precisam de um servidor ou de uma plataforma de e-commerce
- [ ] Domínio próprio

---

## Identidade visual

Tudo segue o **manual da marca Bellz**:

- **Logo** sempre sobre fundo escuro, na cor principal `#E25525`
- **Paleta** de 16 cores vibrantes sobre preto e grafite
- **Fontes:** Montserrat (textos), Bebas Neue (títulos) e Permanent Marker (detalhes "spray")

Detalhes e regras em [compartilhado/README.md](compartilhado/README.md).
