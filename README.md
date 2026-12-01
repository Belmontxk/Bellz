# Bellz

Site da Bellz: streetwear com estampas de anime, games e cultura pop.
*Criado por geeks, feito pra quem é livre.*

Site estático em HTML, CSS e JS puros, sem build e sem dependências. Basta abrir o `index.html` ou servir a pasta:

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
```

## Como adicionar uma estampa

1. Pegue o PNG transparente em *Estampas Finais* no Drive.
2. Converta para WebP com uns 1100 px de altura e salve em `assets/img/estampas/<id>.webp`.
3. Adicione uma linha em `assets/js/catalogo.js`:

   ```js
   { id: "<id>", nome: "Nome da estampa", universo: "Nome do anime", cor: "preto" },
   ```

O filtro por universo é gerado automaticamente.

## Identidade visual

Tudo segue o manual da marca:

- **Logo** sempre sobre fundo escuro, na cor principal `#E25525`. O arquivo `logo-bellz.png` é branco com transparência e o CSS pinta ele de qualquer cor (`.logo-mask`).
- **Paleta** com as 16 cores do manual, em variáveis CSS no topo do `style.css`.
- **Tipografia:** Montserrat nos textos, Bebas Neue nos títulos e Permanent Marker nos detalhes "spray".

## Pendências para o time

- [ ] Links de Instagram, WhatsApp e e-mail (procure `data-placeholder` no `index.html`)
- [ ] Botão "Quero essa" do modal (hoje leva para a seção de contato)
- [ ] Preços, tamanhos disponíveis e forma de compra
- [ ] Domínio e hospedagem (funciona direto no GitHub Pages)
