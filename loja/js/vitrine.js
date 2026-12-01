/* Bellz Loja — vitrine: busca, filtros, ordenação e grade de produtos */
(() => {
  "use strict";
  const { $, $$, card, imagem, esc } = window.Loja;
  const L = window.BELLZ_LOJA;
  const P = L.PRODUTOS;

  /* ---------- banner e atalhos ---------- */
  const banner = $("#banner-vitrine");
  [["makima", "grafite"], ["goku", "preto"], ["luffy-g5", "roxo"]].forEach(([id, cor], i) => {
    const d = document.createElement("div");
    d.className = `banner__tee banner__tee--${i}`;
    d.appendChild(imagem(L.porId(id), cor, { lazy: false }));
    banner.appendChild(d);
  });
  $("#atalho-camisetas").appendChild(imagem(L.porId("rengoku"), "preto"));
  $("#atalho-novidades").appendChild(imagem(L.porId("asuka"), "vinho"));

  /* ---------- estado ---------- */
  const estado = { categoria: null, novidades: false, universos: new Set(), tamanhos: new Set(), preco: null, busca: "", ordem: "destaque" };
  const FAIXAS = [
    { id: "ate80", nome: "Até R$ 80", teste: (v) => v <= 80 },
    { id: "80a150", nome: "R$ 80 a R$ 150", teste: (v) => v > 80 && v <= 150 },
    { id: "150", nome: "Acima de R$ 150", teste: (v) => v > 150 },
  ];
  const normal = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  /* ---------- chips de filtro ---------- */
  function chip(grupo, valor, rotulo, n) {
    return `<button type="button" class="chip" data-grupo="${grupo}" data-valor="${esc(valor)}" aria-pressed="false">${esc(rotulo)}${n != null ? `<span class="chip__n">${n}</span>` : ""}</button>`;
  }
  const conta = (f) => P.filter(f).length;
  $("#f-categoria").innerHTML = L.CATEGORIAS.map((c) => chip("categoria", c.id, c.nome, conta((p) => p.categoria === c.id))).join("")
    + chip("novidades", "1", "Novidades", conta((p) => p.novo));
  const universos = [...new Set(P.map((p) => p.universo))].sort((a, b) => (a === "Bellz") - (b === "Bellz") || a.localeCompare(b));
  $("#f-universo").innerHTML = universos.map((u) => chip("universo", u, u, conta((p) => p.universo === u))).join("");
  $("#f-tamanho").innerHTML = ["P", "M", "G", "GG", "XG", "Único"].map((t) => chip("tamanho", t, t)).join("");
  $("#f-preco").innerHTML = FAIXAS.map((f) => chip("preco", f.id, f.nome)).join("");

  $("#painel-filtros").addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c) return;
    const { grupo, valor } = c.dataset;
    if (grupo === "categoria") estado.categoria = estado.categoria === valor ? null : valor;
    if (grupo === "novidades") estado.novidades = !estado.novidades;
    if (grupo === "universo") alternar(estado.universos, valor);
    if (grupo === "tamanho") alternar(estado.tamanhos, valor);
    if (grupo === "preco") estado.preco = estado.preco === valor ? null : valor;
    sincronizarHash();
    render();
  });
  const alternar = (set, v) => (set.has(v) ? set.delete(v) : set.add(v));

  /* ---------- filtro + ordem ---------- */
  function filtrar() {
    const q = normal(estado.busca.trim());
    let lista = P.filter((p) =>
      (!estado.categoria || p.categoria === estado.categoria) &&
      (!estado.novidades || p.novo) &&
      (!estado.universos.size || estado.universos.has(p.universo)) &&
      (!estado.tamanhos.size || p.tamanhos.some((t) => estado.tamanhos.has(t))) &&
      (!estado.preco || FAIXAS.find((f) => f.id === estado.preco).teste(p.preco)) &&
      (!q || normal(`${p.nome} ${p.universo} ${p.categoria}`).includes(q))
    );
    const ord = {
      novos: (a, b) => b.novo - a.novo,
      menor: (a, b) => a.preco - b.preco,
      maior: (a, b) => b.preco - a.preco,
      az: (a, b) => a.nomeCurto.localeCompare(b.nomeCurto),
    }[estado.ordem];
    if (ord) lista = [...lista].sort(ord);
    return lista;
  }

  function titulo() {
    if (estado.novidades) return ["Recém-chegados", "Novidades"];
    const c = L.CATEGORIAS.find((x) => x.id === estado.categoria);
    if (c) return ["Loja", c.nome];
    if (estado.busca.trim()) return ["Busca", `“${estado.busca.trim()}”`];
    return ["Loja", "Todos os produtos"];
  }

  function render() {
    const lista = filtrar();
    const ul = $("#vitrine");
    ul.innerHTML = "";
    lista.forEach((p, i) => ul.appendChild(card(p, { lazy: i > 7 })));
    $("#vitrine-vazia").hidden = lista.length > 0;
    $("#catalogo-conta").textContent = `${lista.length} ${lista.length === 1 ? "produto" : "produtos"}`;
    const [k, t] = titulo();
    $("#catalogo-kicker").textContent = k;
    $("#catalogo-titulo").textContent = t;

    // estado visual dos chips
    $$("#painel-filtros .chip").forEach((c) => {
      const { grupo, valor } = c.dataset;
      const on = (grupo === "categoria" && estado.categoria === valor) ||
        (grupo === "novidades" && estado.novidades) ||
        (grupo === "universo" && estado.universos.has(valor)) ||
        (grupo === "tamanho" && estado.tamanhos.has(valor)) ||
        (grupo === "preco" && estado.preco === valor);
      c.setAttribute("aria-pressed", String(on));
    });
    const n = (estado.categoria ? 1 : 0) + (estado.novidades ? 1 : 0) + estado.universos.size + estado.tamanhos.size + (estado.preco ? 1 : 0);
    const badge = $("#filtros-n");
    badge.textContent = n; badge.hidden = !n;
  }

  function limpar() {
    Object.assign(estado, { categoria: null, novidades: false, preco: null, busca: "" });
    estado.universos.clear(); estado.tamanhos.clear();
    $("#campo-busca").value = "";
    sincronizarHash();
    render();
  }
  $("#limpar-filtros").addEventListener("click", limpar);
  $("#limpar-vazio").addEventListener("click", limpar);

  let tempo;
  $("#campo-busca").addEventListener("input", (e) => {
    clearTimeout(tempo);
    tempo = setTimeout(() => { estado.busca = e.target.value; render(); }, 120);
  });
  $("#ordem").addEventListener("change", (e) => { estado.ordem = e.target.value; render(); });

  // painel de filtros no celular
  const btnF = $("#abrir-filtros"), painel = $("#painel-filtros");
  btnF.addEventListener("click", () => {
    const aberto = painel.classList.toggle("is-aberto");
    btnF.setAttribute("aria-expanded", String(aberto));
  });

  /* ---------- hash: #camisetas, #bones, #moletons, #novidades, #busca ---------- */
  function sincronizarHash() {
    const h = estado.novidades ? "novidades" : estado.categoria || "";
    const atual = location.hash.slice(1);
    if (h !== atual && !(atual === "busca" && !h)) history.replaceState(null, "", h ? `#${h}` : location.pathname);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }
  function lerHash(rolar) {
    const h = location.hash.slice(1);
    if (h === "busca") {
      $("#catalogo").scrollIntoView({ behavior: rolar ? "smooth" : "auto" });
      setTimeout(() => $("#campo-busca").focus(), 300);
      return;
    }
    estado.categoria = L.CATEGORIAS.some((c) => c.id === h) ? h : null;
    estado.novidades = h === "novidades";
    render();
    if (h && rolar !== false) $("#catalogo").scrollIntoView({ behavior: "smooth" });
  }
  window.addEventListener("hashchange", (e) => { if (e.isTrusted) lerHash(true); });
  // atalhos e links do topo para a própria vitrine
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"], a[href^="index.html#"]');
    if (!a) return;
    const h = a.getAttribute("href").split("#")[1];
    if (["camisetas", "bones", "moletons", "novidades", "busca"].includes(h) && location.hash.slice(1) === h) {
      e.preventDefault(); lerHash(true);
    }
  });

  render();
  if (location.hash) lerHash(true);
})();
