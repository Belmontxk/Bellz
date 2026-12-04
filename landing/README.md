# 🎨 Landing page — Drop 01

A página de apresentação da Bellz. Serve para **mostrar a marca e o drop**, com visual de grafite e muita animação. Não vende: os botões de compra levam para a [loja](../loja/).

Endereço: `/landing/` (a raiz do site redireciona para cá).

---

## Arquivos

| Arquivo | O que tem |
|---|---|
| `index.html` | A página inteira, seção por seção |
| `css/landing.css` | Estilos e animações **só da landing** |
| `js/landing.js` | Toda a interação da página |
| `video/bellz-drop01.mp4` | Filme do Drop 01 (comprimido, ~7 MB) |
| `video/bellz-drop01-poster.jpg` | Imagem que aparece antes do vídeo carregar |

A página também carrega, nesta ordem, os arquivos de `../compartilhado/`:

```html
<link rel="stylesheet" href="../compartilhado/css/base.css">   <!-- identidade -->
<link rel="stylesheet" href="css/landing.css">                 <!-- só da landing -->
...
<script src="../compartilhado/js/catalogo.js"></script>         <!-- estampas e bonés -->
<script src="../compartilhado/js/tee.js"></script>              <!-- desenho da camiseta -->
<script src="js/landing.js"></script>                           <!-- interações -->
```

---

## Seções da página (em ordem)

| Seção | `id` no HTML | O que faz |
|---|---|---|
| Hero | `#inicio` | Título "É street geek na veia.", foto do grupo em polaroid, adesivos e a **parede de spray** (o visitante grafita com o mouse ou o dedo) |
| Faixas cruzadas | `.faixas` | Duas faixas em X, laranja e rosa, rodando e pingando tinta |
| Filme | `#filme` | O vídeo numa moldura de celular |
| Coleção | `#colecao` | As 16 estampas com filtro por anime. Cada uma abre uma janela para testar as cores da camiseta, com botão "Quero essa" que leva ao produto na loja |
| Bonés | `#bones` | Os 15 bonés com troca de cor |
| Lookbook | `#lookbook` | Mosaico com as fotos do Ensaio Bellz |
| Manifesto | `#manifesto` | História, missão, visão e os 5 valores (textos do manual da marca) |
| Logo em cores | `.cores` | O logo trocando entre as 16 cores da paleta |
| Contato | `#contato` | "Vista o que você ama." com Instagram, WhatsApp e e-mail (**links ainda em `#`**) |

---

## Como editar

### Textos
Estão direto no `index.html`. Procure pelo texto que quer mudar e edite. Os títulos com efeito (gotas, rabiscos) têm atributos especiais. Veja abaixo antes de mexer neles.

### Estampas da coleção
A lista vem de `../compartilhado/js/catalogo.js`. **Não edite a coleção aqui.** Adicione no catálogo compartilhado e ela aparece na landing e na loja ao mesmo tempo. Passo a passo em [compartilhado/README.md](../compartilhado/README.md#adicionar-uma-estampa).

### Fotos do lookbook
As fotos estão em `../compartilhado/img/fotos/`. Para trocar uma, substitua o arquivo `.webp` (mesmo nome) ou mude o `src` no bloco `<div class="mosaico">` do `index.html`. Sempre escreva um `alt` descrevendo a foto.

### Vídeo
1. Comprima o vídeo novo (vertical, 9:16) para ficar abaixo de ~10 MB:
   ```bash
   ffmpeg -i original.mp4 -c:v libx264 -crf 30 -preset slow -pix_fmt yuv420p \
          -c:a aac -b:a 80k -movflags +faststart landing/video/bellz-drop01.mp4
   ```
2. Gere a capa a partir de um quadro bonito (aqui, o segundo 63):
   ```bash
   ffmpeg -ss 63 -i landing/video/bellz-drop01.mp4 -frames:v 1 -q:v 4 landing/video/bellz-drop01-poster.jpg
   ```
3. Se mudar a duração, atualize o selo "1:23" no `index.html` (procure `filme__duracao`).

### Contatos
Procure `data-placeholder` no `index.html` e troque o `href="#"` pelo link real (`https://instagram.com/...`, `https://wa.me/55DDDNUMERO`, `mailto:...`).

---

## Animações (camada "grafite")

Todas ficam no fim do `css/landing.css` (seção **GRAFITE**) e no fim do `js/landing.js`. As animações começam **ligadas para todo mundo**, mesmo com "reduzir movimento" ligado no aparelho. Quem quiser desliga pelo **botão de pausa no topo** (a escolha fica salva no navegador; ver `compartilhado/js/movimento.js`). Desligadas, tudo fica parado e o conteúdo nunca depende da animação para aparecer.

| Efeito | Como usar no HTML | Onde está o código |
|---|---|---|
| **Tinta escorrendo** | `data-drips="5"` no elemento. Opcionais: `data-drips-max="44"` (comprimento máx. em px), `data-drips-delay="1.2"` (segundos), `data-drips-queda="110"` (quanto o pingo cai), `data-drips-poca="0"` (sem poça no topo) | CSS: "tinta escorrendo" · JS: "gotas escorrendo" · filtro SVG `#tinta` no topo do `index.html` |
| **Risco de pincel** embaixo da palavra | classe `pincel` | CSS: `.pincel::after` |
| **Mancha de spray** atrás do título | `data-splat="#e25525"` no título (cor da mancha) | JS: "manchas de spray" |
| **Rabiscos à mão** (coroa, raio, estrela, seta, círculo, risco) | `<svg class="doodle doodle--coroa">` com `<path pathLength="1">` | CSS: "rabiscos desenhados à mão" |
| **Palavras gigantes** no fundo | `<div class="palavrao" data-velocidade="0.35">` | CSS: "palavras gigantes" · JS: "palavras gigantes" |
| **Entrada das seções** | automático (classe `revelar`) | JS: lista no `IntersectionObserver` |
| **Parede de spray** no hero | `<canvas id="spray">` | JS: "parede de spray no hero" |

**Sobre as gotas de tinta:** elas usam a técnica *gooey*. Todas as gotas de um elemento ficam num mesmo container com um filtro SVG (desfoque + corte de transparência), que funde as formas próximas e cria o "pescoço" e a ponta redonda da tinta. Se as gotas ficarem quadradas, confira se o filtro `<filter id="tinta">` continua no topo do `index.html`.

---

## Dependências da loja

A landing linka para a loja em dois lugares. Se a loja mudar de endereço, atualize:
- menu: botão **Loja** (`../loja/index.html`)
- janela da estampa: botão **Quero essa** (montado em `js/landing.js`, procure `modal-cta`)
