/* Bellz Loja — página de produto (produto.html#id-do-produto) */
(() => {
  "use strict";
  const { $, $$, fmt, esc, imagem, card, preco, parcelas, icone, sacola, favoritos, opcoesFrete, mascaraCep, abrirGaveta, toast } = window.Loja;
  const L = window.BELLZ_LOJA;
  const DESCONTO_PIX = 0.05; // PROVISÓRIO

  let p, cor, tamanho, qtd, vista;

  $("#ico-frete").innerHTML = icone("caminhao");
  $("#p-fav").innerHTML = icone("coracao");

  function vistas() {
    if (p.tipo === "tee" || p.tipo === "tee-logo") {
      return [
        { id: "costas", rotulo: "Costas" },
        { id: "frente", rotulo: "Frente" },
        { id: "detalhe", rotulo: "Detalhe da estampa" },
      ];
    }
    return [{ id: "foto", rotulo: p.tipo === "bone" ? "Frente" : "Foto" }];
  }

  function desenharGaleria() {
    const principal = $("#foto-principal");
    principal.innerHTML = "";
    principal.classList.toggle("is-detalhe", vista === "detalhe");
    principal.appendChild(imagem(p, cor, { lado: vista === "frente" ? "frente" : "costas", grande: true, lazy: false }));
    const v = vistas().find((x) => x.id === vista);
    principal.insertAdjacentHTML("beforeend", `<span class="galeria__rotulo">${esc(v.rotulo)}</span>`);
    principal.setAttribute("aria-label", `${p.nome}, ${L.corDe(p, cor).nome}, ${v.rotulo}`);

    const minis = $("#miniaturas");
    minis.innerHTML = "";
    minis.hidden = vistas().length < 2;
    vistas().forEach((x) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "galeria__mini";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-current", String(x.id === vista));
      b.setAttribute("aria-selected", String(x.id === vista));
      b.setAttribute("aria-label", x.rotulo);
      b.appendChild(imagem(p, cor, { lado: x.id === "frente" ? "frente" : "costas" }));
      b.addEventListener("click", () => { vista = x.id; desenharGaleria(); });
      minis.appendChild(b);
    });
  }

  function desenharCores() {
    const box = $("#p-cores");
    box.innerHTML = p.cores.map((c) => {
      const k = L.corDe(p, c);
      return `<button type="button" class="swatch" role="radio" aria-checked="${c === cor}" aria-label="${esc(k.nome)}" data-cor="${c}" style="--sw:${k.hex}"></button>`;
    }).join("");
    $("#p-cor-nome").textContent = L.corDe(p, cor).nome;
  }

  function desenharTamanhos() {
    $("#p-tamanhos").innerHTML = p.tamanhos.map((t) =>
      `<button type="button" role="radio" aria-checked="${t === tamanho}" data-tam="${esc(t)}">${esc(t)}</button>`).join("");
    $("#p-tam-nome").textContent = tamanho || "escolha";
    $("#abrir-medidas").hidden = !window.BELLZ_MEDIDAS[p.categoria];
  }

  function desenhar() {
    const id = decodeURIComponent(location.hash.slice(1));
    p = L.porId(id);
    if (!p) {
      $("#produto").innerHTML = `<div class="vazio vazio--grande" style="grid-column:1/-1">
        <p class="vazio__titulo">Produto não encontrado</p>
        <p>Esse link pode ter mudado. Dá uma olhada na vitrine.</p>
        <a class="btn btn--primario" href="index.html">Ir para a loja</a></div>`;
      $(".relacionados").hidden = true;
      return;
    }
    cor = p.corPadrao;
    tamanho = p.tamanhos.length === 1 ? p.tamanhos[0] : null;
    qtd = 1;
    vista = vistas()[0].id;
    document.title = `${p.nome} · Loja Bellz`;

    const cat = L.CATEGORIAS.find((c) => c.id === p.categoria);
    $("#migalha-categoria").textContent = cat.nome;
    $("#migalha-categoria").href = `index.html#${cat.id}`;
    $("#migalha-nome").textContent = p.nomeCurto;

    $("#p-universo").textContent = p.universo;
    $("#p-nome").textContent = p.nome;
    $("#p-preco").innerHTML = preco(p);
    $("#p-parcelas").textContent = parcelas(p.preco);
    $("#p-pix").innerHTML = `<strong>${fmt(p.preco * (1 - DESCONTO_PIX))}</strong> no Pix (${DESCONTO_PIX * 100}% off)`;
    $("#p-desc").textContent = p.descricao;
    $("#p-detalhes").innerHTML = p.detalhes.map((d) => `<li>${esc(d)}</li>`).join("");
    $("#p-cuidados").innerHTML = p.cuidados.map((d) => `<li>${esc(d)}</li>`).join("");
    $("#qtd").textContent = qtd;
    $("#tam-erro").hidden = true;
    $("#frete-lista").innerHTML = "";
    $("#p-fav").dataset.fav = p.id;
    $("#p-fav").setAttribute("aria-pressed", String(favoritos.tem(p.id)));
    $("#p-fav").setAttribute("aria-label", `Favoritar ${p.nome}`);

    desenharGaleria();
    desenharCores();
    desenharTamanhos();
    desenharRelacionados();
  }

  function desenharRelacionados() {
    const mesmo = L.PRODUTOS.filter((x) => x.id !== p.id && x.universo === p.universo && p.universo !== "Bellz");
    const resto = L.PRODUTOS.filter((x) => x.id !== p.id && !mesmo.includes(x))
      .sort((a, b) => (b.categoria !== p.categoria) - (a.categoria !== p.categoria) || b.novo - a.novo);
    const ul = $("#relacionados");
    ul.innerHTML = "";
    [...mesmo, ...resto].slice(0, 4).forEach((x) => ul.appendChild(card(x)));
  }

  /* ---------- interações ---------- */
  $("#p-cores").addEventListener("click", (e) => {
    const s = e.target.closest("[data-cor]");
    if (!s) return;
    cor = s.dataset.cor;
    desenharCores();
    desenharGaleria();
  });
  $("#p-tamanhos").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tam]");
    if (!b) return;
    tamanho = b.dataset.tam;
    $("#p-tamanhos").classList.remove("is-erro");
    $("#tam-erro").hidden = true;
    desenharTamanhos();
  });
  // setas do teclado nos grupos de opção
  [$("#p-cores"), $("#p-tamanhos")].forEach((g) => g.addEventListener("keydown", (e) => {
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!dir) return;
    const r = $$('[role="radio"]', g), i = r.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const n = r[(i + dir + r.length) % r.length];
    n.click(); $$('[role="radio"]', g)[(i + dir + r.length) % r.length].focus();
  }));

  const mudarQtd = (d) => { qtd = Math.max(1, Math.min(10, qtd + d)); $("#qtd").textContent = qtd; };
  $("#qtd-menos").addEventListener("click", () => mudarQtd(-1));
  $("#qtd-mais").addEventListener("click", () => mudarQtd(1));

  $("#adicionar").addEventListener("click", () => {
    if (!tamanho) {
      const g = $("#p-tamanhos");
      g.classList.remove("is-erro"); void g.offsetWidth; g.classList.add("is-erro");
      $("#tam-erro").hidden = false;
      g.querySelector("button")?.focus();
      return;
    }
    sacola.add({ id: p.id, cor, tamanho, qtd });
    $$('[data-contador="sacola"]').forEach((n) => { n.classList.remove("is-pulo"); void n.offsetWidth; n.classList.add("is-pulo"); });
    abrirGaveta(); // a própria sacola aberta confirma que o item entrou
  });

  const cep = $("#cep");
  cep.addEventListener("input", () => (cep.value = mascaraCep(cep.value)));
  $("#form-frete").addEventListener("submit", (e) => {
    e.preventDefault();
    const ops = opcoesFrete(cep.value, p.preco * qtd);
    const lista = $("#frete-lista");
    if (!ops) { lista.innerHTML = `<li><span class="erro-msg">Digite um CEP com 8 números.</span></li>`; return; }
    lista.innerHTML = ops.map((o) =>
      `<li><span>${o.nome} · ${o.prazo}</span><strong class="${o.valor ? "" : "gratis"}">${o.valor ? fmt(o.valor) : "Grátis"}</strong></li>`).join("");
  });

  const medidas = $("#medidas");
  $("#abrir-medidas").addEventListener("click", () => {
    $("#medidas-conteudo").innerHTML = window.tabelaMedidas(p.categoria);
    medidas.showModal();
  });
  $("#fechar-medidas").addEventListener("click", () => medidas.close());
  medidas.addEventListener("click", (e) => { if (e.target === medidas) medidas.close(); });

  window.addEventListener("hashchange", () => { desenhar(); window.scrollTo({ top: 0, behavior: "smooth" }); });
  desenhar();
})();
