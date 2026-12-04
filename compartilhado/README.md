# 🧩 Compartilhado — usado pela landing page e pela loja

Esta pasta guarda tudo que as duas partes do site usam: a **identidade visual**, as **imagens** e os **dados das estampas**.

> ⚠ **Qualquer mudança aqui aparece na landing E na loja.** Depois de mexer, abra as duas (`/landing/` e `/loja/`) e confira.

```
compartilhado/
├── css/base.css      Identidade e componentes comuns
├── js/catalogo.js    Estampas, cores de camiseta e bonés
├── js/tee.js         Desenho da camiseta em SVG
├── js/movimento.js   Botão que liga e desliga as animações (vai no <head>)
└── img/
    ├── estampas/     Artes das camisetas (PNG transparente convertido para WebP)
    ├── bones/        Foto do boné em cada uma das 15 cores
    ├── fotos/        Fotos do Ensaio Bellz (lookbook e loja)
    └── marca/        Logo, favicons e imagem de compartilhamento
```

---

## `css/base.css`: identidade

Carregado **antes** do CSS de cada parte (`landing/css/landing.css` ou `loja/css/loja.css`).

### Cores (tokens)
Ficam no bloco `:root` no topo do arquivo. Use sempre a variável, nunca o código da cor direto.

| Variável | Uso |
|---|---|
| `--bg`, `--bg-2`, `--surface`, `--surface-2` | Fundos, do mais escuro ao mais claro |
| `--line` | Bordas e divisórias |
| `--text`, `--muted` | Texto principal e secundário |
| `--marca` `#e25525` | **Cor principal do logo** e dos botões |
| `--dourado`, `--rosa`, `--rosa-choque`, `--lima`, `--coral`… | Paleta de 16 cores do manual, para detalhes |

### Fontes
| Variável | Fonte | Uso |
|---|---|---|
| `--font-texto` | Montserrat | Textos |
| `--font-display` | Bebas Neue | Títulos |
| `--font-spray` | Permanent Marker | Detalhes "spray" (kickers, adesivos) |

As fontes vêm do Google Fonts, pelo `<link>` no `<head>` de cada página.

### Componentes comuns
| Classe | O que é |
|---|---|
| `.logo-mask` | O logo Bellz recolorível. A cor vem de `--logo-cor` |
| `.btn`, `.btn--primario`, `.btn--fantasma`, `.btn--bloco` | Botões |
| `.topo`, `.menu`, `.menu__cta` | Barra do topo e menu (inclui a versão de celular) |
| `.kicker`, `.secao__titulo`, `.secao__desc` | Texto "spray" acima do título, título grande e descrição |
| `.chip` | Botão de filtro em forma de pílula |
| `.swatch`, `.swatches` | Bolinhas de cor |
| `.tee`, `.tee__arte`, `.tee__logo-peito`, `.tee__logo-costas` | Mockup da camiseta (ver `tee.js`) |
| `.rodape`, `.rodape__inner`… | Estrutura do rodapé |
| `.modal__fechar` | Botão × dos modais |
| `.sr`, `.skip` | Acessibilidade (texto só para leitor de tela, "pular para o conteúdo") |

---

## Regras da marca (do manual Bellz)

- O **logo vai sempre sobre fundo escuro**. O manual proíbe usar em fundo claro.
- Cor principal do logo: `#E25525`. Nas estampas e no boné ele aparece em outras cores da paleta.
- `img/marca/logo-bellz.png` é **branco com fundo transparente**. Na página, use `.logo-mask` e escolha a cor por CSS:
  ```html
  <span class="logo-mask" style="--logo-cor: var(--dourado); width: 120px"></span>
  ```

---

## `js/catalogo.js`: estampas e cores

É a **fonte única** das estampas. A landing usa para a coleção, e a loja transforma cada estampa numa camiseta à venda.

```js
window.CORES_CAMISETA = { preto: { nome: "Preto", hex: "#141416" }, ... };  // cores de camiseta
window.CATALOGO = [ { id: "goku", nome: "Goku Instinto Superior", universo: "Dragon Ball", cor: "preto" }, ... ];
window.BONES = [ { id: "preto", nome: "Preto", hex: "#151515" }, ... ];
```

| Campo | Significado |
|---|---|
| `id` | Nome do arquivo da estampa (`img/estampas/<id>.webp`) e o link do produto na loja (`produto.html#<id>`). Só letras minúsculas, números e hífen |
| `nome` | Nome do personagem ou da arte |
| `universo` | Anime ou franquia. Vira filtro na landing e na loja |
| `cor` | Cor de camiseta que aparece primeiro (uma chave de `CORES_CAMISETA`) |

### Adicionar uma estampa
1. No Drive, pegue o PNG transparente em **Estampas Finais**.
2. Converta para WebP com ~1100 px de altura, recortando a transparência em volta. Com Python:
   ```bash
   pip install pillow
   python3 -c "
   from PIL import Image
   im = Image.open('Arte.png').convert('RGBA')
   im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
   h = 1100; im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
   im.save('compartilhado/img/estampas/novo-id.webp', 'WEBP', quality=82, method=6)"
   ```
   Sem Python: use o site [squoosh.app](https://squoosh.app) (formato WebP, qualidade ~80).
3. Adicione a linha em `CATALOGO`:
   ```js
   { id: "novo-id", nome: "Nome da Arte", universo: "Nome do Anime", cor: "preto" },
   ```
4. Pronto: a estampa aparece na coleção da landing e como camiseta na loja. Para mudar o preço dela, veja [loja/README.md](../loja/README.md#promoção-e-novidades).

### Adicionar uma cor de camiseta
Acrescente em `CORES_CAMISETA` (`id: { nome, hex }`). Ela passa a aparecer na landing e em todas as camisetas da loja.

### Adicionar um boné
1. Salve a foto quadrada em `img/bones/<id>.webp` (~300×300).
2. Acrescente em `BONES`: `{ id: "<id>", nome: "Nome da cor", hex: "#cor" }`.

---

## `js/tee.js`: desenho da camiseta

Desenha a camiseta em SVG, com a cor que quiser e a estampa por cima. Assim não é preciso ter uma foto de cada estampa em cada cor.

```js
const el = BellzTee.criar({
  estampa: "goku",      // id do catálogo (ou null)
  arte: "estampa",      // "estampa" ou "logo" (logo Bellz grande nas costas)
  cor: "#141416",       // cor da camiseta
  lado: "costas",       // "costas" ou "frente" (frente mostra o logo pequeno no peito)
  base: "../",          // caminho da página até a raiz do site
  corLogo: "#e25525",   // cor do logo
  grande: false,
  lazy: true,
});
BellzTee.pintar(el, "#4a2373");  // troca a cor depois
```

A posição da estampa na camiseta está em `.tee__arte` no `base.css`.

---

## `img/`: imagens

| Pasta | Formato | Tamanho | Usada em |
|---|---|---|---|
| `estampas/` | WebP transparente | ~1100 px de altura | Landing (coleção) e loja (camisetas) |
| `bones/` | WebP | ~300×300 | Landing (bonés) e loja (boné) |
| `fotos/` | WebP | até 1400 px no lado maior | Landing (hero e lookbook) e loja (moletom, atalhos) |
| `marca/` | PNG/JPG | — | Logo, favicon, ícone e imagem para redes sociais (`og-image.jpg`) |

**Use sempre WebP** para fotos e estampas. Os PNGs originais do Drive têm de 2 a 7 MB cada e deixariam o site lento. Todas as pessoas que aparecem nas fotos autorizaram o uso.

## `js/movimento.js`: ligar e desligar as animações

As animações do site começam **ligadas para todo mundo**. Qualquer botão com o atributo `data-movimento` alterna entre ligado e desligado, e a escolha fica salva no navegador. Hoje tem um no topo da landing e outro no rodapé da loja.

- Desligado = classe `sem-movimento` no `<html>`. No CSS, escreva `.sem-movimento .minha-coisa { animation: none; }` para parar algo novo (o `base.css` já encurta todas as animações e transições).
- No JS, pergunte `BellzMovimento.ligado()` antes de começar um movimento, e escute `document.addEventListener("bellz:movimento", e => e.detail.ligado)` para parar o que está rodando.
- Carregue o arquivo no `<head>`, antes do `base.css`, em toda página nova.
