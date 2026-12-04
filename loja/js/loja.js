/*
 * Bellz Loja — núcleo compartilhado por todas as páginas da loja
 * ------------------------------------------------------------------
 * Topo e rodapé, sacola (carrinho), favoritos, pedidos de demonstração,
 * frete simulado, cards de produto e avisos.
 *
 * Tudo fica salvo só no navegador de quem visita (localStorage).
 * Não existe servidor nem pagamento: é uma loja de DEMONSTRAÇÃO.
 */
(() => {
  "use strict";

  const BASE = "../"; // as páginas ficam em loja/; daqui até a raiz do site
  const L = window.BELLZ_LOJA;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const fmt = (v) => moeda.format(v);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------------------------------------------------------
   * Armazenamento (à prova de navegador que bloqueia localStorage)
   * ------------------------------------------------------------- */
  const memoria = {};
  const ler = (k, padrao) => {
    try { const v = localStorage.getItem("bellz:" + k); return v ? JSON.parse(v) : padrao; }
    catch { return k in memoria ? memoria[k] : padrao; }
  };
  const salvar = (k, v) => {
    memoria[k] = v;
    try { localStorage.setItem("bellz:" + k, JSON.stringify(v)); } catch { /* segue só em memória */ }
  };

  /* ---------------------------------------------------------------
   * Sacola
   * ------------------------------------------------------------- */
  const ouvintes = new Set();
  const avisar = () => ouvintes.forEach((f) => f());

  const sacola = {
    itens: () => ler("sacola", []).filter((i) => L.porId(i.id)),
    salvar(itens) { salvar("sacola", itens); avisar(); },
    chave: (i) => `${i.id}|${i.cor}|${i.tamanho}`,
    add(item) {
      const itens = sacola.itens();
      const achou = itens.find((i) => sacola.chave(i) === sacola.chave(item));
      if (achou) achou.qtd = Math.min(10, achou.qtd + item.qtd);
      else itens.push({ ...item });
      sacola.salvar(itens);
    },
    qtd(chave, qtd) {
      const itens = sacola.itens();
      const it = itens.find((i) => sacola.chave(i) === chave);
      if (it) it.qtd = Math.max(1, Math.min(10, qtd));
      sacola.salvar(itens);
    },
    remover(chave) { sacola.salvar(sacola.itens().filter((i) => sacola.chave(i) !== chave)); },
    limpar() { sacola.salvar([]); },
    contagem: () => sacola.itens().reduce((s, i) => s + i.qtd, 0),
    subtotal: () => sacola.itens().reduce((s, i) => s + L.porId(i.id).preco * i.qtd, 0),
    aoMudar: (f) => ouvintes.add(f),
  };

  /* ---------------------------------------------------------------
   * Favoritos
   * ------------------------------------------------------------- */
  const favoritos = {
    lista: () => ler("favoritos", []).filter((id) => L.porId(id)),
    tem: (id) => favoritos.lista().includes(id),
    alternar(id) {
      const l = favoritos.lista();
      const agora = !l.includes(id);
      salvar("favoritos", agora ? [...l, id] : l.filter((x) => x !== id));
      $$(`[data-fav="${id}"]`).forEach((b) => b.setAttribute("aria-pressed", String(agora)));
      atualizarContadores();
      toast(agora ? "Salvo nos favoritos" : "Removido dos favoritos");
      return agora;
    },
  };

  /* ---------------------------------------------------------------
   * Frete e cupom (SIMULAÇÃO para o design — valores provisórios)
   * ------------------------------------------------------------- */
  const REGIOES = [
    { faixa: [0, 1], nome: "SP", pac: [3, 5, 14.9], sedex: [1, 2, 24.9] },
    { faixa: [2, 3], nome: "Sudeste", pac: [4, 6, 17.9], sedex: [2, 3, 29.9] },
    { faixa: [4, 6], nome: "Norte/Nordeste", pac: [8, 12, 27.9], sedex: [4, 6, 44.9] },
    { faixa: [7, 7], nome: "Centro-Oeste", pac: [5, 8, 22.9], sedex: [3, 4, 36.9] },
    { faixa: [8, 9], nome: "Sul", pac: [5, 8, 19.9], sedex: [2, 4, 32.9] },
  ];
  function opcoesFrete(cep, subtotal) {
    const n = String(cep).replace(/\D/g, "");
    if (n.length !== 8) return null;
    const d = +n[0];
    const r = REGIOES.find((x) => d >= x.faixa[0] && d <= x.faixa[1]);
    const gratis = subtotal >= L.FRETE_GRATIS_ACIMA;
    return [
      { id: "pac", nome: "Econômico", prazo: `${r.pac[0]} a ${r.pac[1]} dias úteis`, valor: gratis ? 0 : r.pac[2] },
      { id: "sedex", nome: "Expresso", prazo: `${r.sedex[0]} a ${r.sedex[1]} dias úteis`, valor: r.sedex[2] },
    ];
  }
  const mascaraCep = (v) => v.replace(/\D/g, "").slice(0, 8).replace(/^(\d{5})(\d)/, "$1-$2");
  const desconto = (cupom, subtotal) => {
    const taxa = L.CUPONS[(cupom || "").toUpperCase()];
    return taxa ? subtotal * taxa : 0;
  };

  /* ---------------------------------------------------------------
   * Imagem do produto (camiseta em SVG, foto do boné ou foto)
   * ------------------------------------------------------------- */
  function imagem(produto, corId, { lado = "costas", grande = false, lazy = true } = {}) {
    const cor = L.corDe(produto, corId || produto.corPadrao);
    if (produto.tipo === "tee" || produto.tipo === "tee-logo") {
      return window.BellzTee.criar({
        estampa: produto.estampa, arte: produto.tipo === "tee-logo" ? "logo" : "estampa",
        cor: cor.hex, lado, base: BASE, grande, lazy,
        corLogo: corId === "grafite" || corId === "preto" ? "#e25525" : "#f4f1ec",
      });
    }
    const img = document.createElement("img");
    img.className = "foto-produto" + (produto.tipo === "bone" ? " foto-produto--bone" : "");
    img.src = produto.tipo === "bone" ? `${BASE}compartilhado/img/bones/${corId || produto.corPadrao}.webp` : BASE + produto.foto;
    img.alt = "";
    if (lazy) img.loading = "lazy";
    img.decoding = "async";
    return img;
  }

  /* ---------------------------------------------------------------
   * Ícones
   * ------------------------------------------------------------- */
  const ICONES = {
    sacola: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    coracao: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    conta: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    busca: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
    menu: '<path d="M4 8h16M4 16h16"/>',
    lixo: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
    caminhao: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
    troca: '<path d="M4 9h13l-3-3M20 15H7l3 3"/>',
    cadeado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
  };
  const icone = (nome, extra = "") =>
    `<svg class="ico ${extra}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONES[nome]}</svg>`;

  /* ---------------------------------------------------------------
   * Topo, rodapé e sacola lateral
   * ------------------------------------------------------------- */
  function montarTopo() {
    const alvo = $("#topo-loja");
    if (!alvo) return;
    alvo.outerHTML = `
      <div class="aviso-loja" role="note">
        <p><strong>Loja em pré-lançamento:</strong> pagamentos ainda não estão ativos. Os pedidos aqui são de demonstração.</p>
      </div>
      <header class="topo topo--loja" id="topo">
        <div class="topo__inner">
          <a href="index.html" class="topo__logo" aria-label="Bellz Loja — início">
            <span class="logo-mask" aria-hidden="true"></span>
            <span class="topo__selo">loja</span>
          </a>
          <nav class="menu menu--loja" id="menu" aria-label="Categorias">
            <a href="index.html#novidades" data-nav="novidades">Novidades</a>
            <a href="index.html#camisetas" data-nav="camisetas">Camisetas</a>
            <a href="index.html#bones" data-nav="bones">Bonés</a>
            <a href="index.html#moletons" data-nav="moletons">Moletons</a>
            <a href="ajuda.html" data-nav="ajuda">Ajuda</a>
            <a href="${BASE}landing/index.html" class="menu__drop">Drop 01 ↗</a>
          </nav>
          <div class="acoes">
            <a class="acao" href="index.html#busca" aria-label="Buscar">${icone("busca")}</a>
            <a class="acao" href="conta.html#favoritos" aria-label="Favoritos">${icone("coracao")}<span class="acao__n" data-contador="favoritos" hidden></span></a>
            <a class="acao acao--conta" href="conta.html" aria-label="Minha conta">${icone("conta")}</a>
            <button class="acao acao--sacola" type="button" id="abrir-sacola" aria-label="Abrir sacola">${icone("sacola")}<span class="acao__n" data-contador="sacola" hidden></span></button>
            <button class="acao menu-btn--loja" type="button" id="menu-btn" aria-controls="menu" aria-expanded="false" aria-label="Abrir menu">${icone("menu")}</button>
          </div>
        </div>
      </header>`;
  }

  function montarRodape() {
    const alvo = $("#rodape-loja");
    if (!alvo) return;
    alvo.outerHTML = `
      <section class="vantagens" aria-label="Vantagens">
        <div class="vantagens__inner">
          <p>${icone("caminhao")}<span><strong>Frete grátis</strong> acima de ${fmt(L.FRETE_GRATIS_ACIMA)}</span></p>
          <p>${icone("troca")}<span><strong>Primeira troca grátis</strong> em até 30 dias</span></p>
          <p>${icone("cadeado")}<span><strong>Compra segura</strong> com Pix, cartão ou boleto</span></p>
        </div>
      </section>
      <footer class="rodape rodape--loja">
        <div class="rodape__inner rodape__inner--loja">
          <div class="rodape__marca">
            <span class="logo-mask rodape__logo" aria-hidden="true"></span>
            <p class="rodape__slogan">Criado por geeks, feito pra quem é livre.</p>
          </div>
          <nav class="rodape__col" aria-label="Loja">
            <h2>Loja</h2>
            <a href="index.html#novidades">Novidades</a>
            <a href="index.html#camisetas">Camisetas</a>
            <a href="index.html#bones">Bonés</a>
            <a href="index.html#moletons">Moletons</a>
          </nav>
          <nav class="rodape__col" aria-label="Ajuda">
            <h2>Ajuda</h2>
            <a href="ajuda.html#tamanhos">Guia de tamanhos</a>
            <a href="ajuda.html#envio">Envio e prazos</a>
            <a href="ajuda.html#trocas">Trocas e devoluções</a>
            <a href="ajuda.html#faq">Perguntas frequentes</a>
          </nav>
          <nav class="rodape__col" aria-label="Bellz">
            <h2>Bellz</h2>
            <a href="${BASE}landing/index.html#manifesto">Manifesto</a>
            <a href="${BASE}landing/index.html#lookbook">Lookbook</a>
            <a href="conta.html">Minha conta</a>
          </nav>
          <form class="rodape__news" id="news" novalidate>
            <h2>Entra pra lista</h2>
            <p>Novos drops e cupons antes de todo mundo.</p>
            <div class="campo-linha">
              <label class="sr" for="news-email">Seu e-mail</label>
              <input id="news-email" type="email" placeholder="seu@email.com" autocomplete="email" required>
              <button class="btn btn--primario btn--mini" type="submit">Quero</button>
            </div>
          </form>
          <button class="btn-movimento btn-movimento--texto rodape__movimento" type="button" data-movimento><svg class="ico-pausar" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg><svg class="ico-ligar" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span data-movimento-texto>Pausar animações</span></button>
          <p class="rodape__copy">© <span data-ano>2026</span> Bellz · Loja de demonstração: nenhum pagamento é processado.</p>
        </div>
      </footer>

      <dialog class="gaveta" id="gaveta" aria-labelledby="gaveta-titulo">
        <div class="gaveta__cabeca">
          <h2 id="gaveta-titulo">Sua sacola</h2>
          <button class="acao" type="button" id="fechar-gaveta" aria-label="Fechar sacola">${icone("fechar")}</button>
        </div>
        <div class="gaveta__frete" id="gaveta-frete"></div>
        <ul class="gaveta__lista" id="gaveta-lista"></ul>
        <div class="gaveta__pe">
          <p class="linha-total"><span>Subtotal</span><strong id="gaveta-subtotal">R$ 0,00</strong></p>
          <a class="btn btn--primario btn--bloco" href="checkout.html">Finalizar compra</a>
          <a class="btn btn--fantasma btn--bloco" href="carrinho.html">Ver sacola</a>
        </div>
      </dialog>

      <div class="toasts" id="toasts" role="status" aria-live="polite"></div>`;
  }

  function atualizarContadores() {
    const n = { sacola: sacola.contagem(), favoritos: favoritos.lista().length };
    $$("[data-contador]").forEach((el) => {
      const v = n[el.dataset.contador];
      el.textContent = v;
      el.hidden = v === 0;
    });
  }

  /* barra de "falta X para o frete grátis" */
  function barraFreteGratis(subtotal) {
    const falta = L.FRETE_GRATIS_ACIMA - subtotal;
    const pct = Math.min(100, (subtotal / L.FRETE_GRATIS_ACIMA) * 100);
    const txt = falta > 0
      ? `Faltam <strong>${fmt(falta)}</strong> para o frete grátis`
      : `<strong>Você ganhou frete grátis!</strong>`;
    return `<p>${txt}</p><div class="progresso" aria-hidden="true"><span style="width:${pct}%"></span></div>`;
  }

  function linhaItem(i, { compacto = false } = {}) {
    const p = L.porId(i.id);
    const cor = L.corDe(p, i.cor);
    const chave = sacola.chave(i);
    const li = document.createElement("li");
    li.className = "item" + (compacto ? " item--compacto" : "");
    li.dataset.chave = chave;
    const mini = document.createElement("a");
    mini.className = "item__img";
    mini.href = `produto.html#${p.id}`;
    mini.setAttribute("aria-label", p.nome);
    mini.appendChild(imagem(p, i.cor));
    li.appendChild(mini);
    li.insertAdjacentHTML("beforeend", `
      <div class="item__info">
        <a class="item__nome" href="produto.html#${p.id}">${esc(p.nome)}</a>
        <p class="item__var"><i style="background:${cor.hex}"></i>${esc(cor.nome)} · ${esc(i.tamanho)}</p>
        <div class="item__acoes">
          <div class="qtd" role="group" aria-label="Quantidade de ${esc(p.nome)}">
            <button type="button" data-qtd="-1" aria-label="Diminuir">−</button>
            <output aria-live="polite">${i.qtd}</output>
            <button type="button" data-qtd="1" aria-label="Aumentar">+</button>
          </div>
          <button class="item__remover" type="button" data-remover aria-label="Remover ${esc(p.nome)}">${icone("lixo")}<span>Remover</span></button>
        </div>
      </div>
      <p class="item__preco">${fmt(p.preco * i.qtd)}</p>`);
    return li;
  }

  /* ações de quantidade/remover em qualquer lista de itens */
  document.addEventListener("click", (e) => {
    const li = e.target.closest(".item[data-chave]");
    if (!li) return;
    const chave = li.dataset.chave;
    const b = e.target.closest("[data-qtd]");
    if (b) {
      const atual = sacola.itens().find((i) => sacola.chave(i) === chave);
      if (atual) sacola.qtd(chave, atual.qtd + +b.dataset.qtd);
    } else if (e.target.closest("[data-remover]")) {
      sacola.remover(chave);
      toast("Item removido da sacola");
    }
  });

  function renderGaveta() {
    const lista = $("#gaveta-lista");
    if (!lista) return;
    const itens = sacola.itens();
    lista.innerHTML = "";
    if (!itens.length) {
      lista.innerHTML = `<li class="vazio"><p>Sua sacola está vazia.</p><a class="btn btn--fantasma" href="index.html">Ver produtos</a></li>`;
    } else {
      itens.forEach((i) => lista.appendChild(linhaItem(i, { compacto: true })));
    }
    $("#gaveta-subtotal").textContent = fmt(sacola.subtotal());
    $("#gaveta-frete").innerHTML = barraFreteGratis(sacola.subtotal());
    $(".gaveta__pe").hidden = !itens.length;
  }

  const abrirGaveta = () => {
    const g = $("#gaveta");
    renderGaveta();
    if (typeof g.showModal === "function") g.showModal(); else g.setAttribute("open", "");
  };

  /* ---------------------------------------------------------------
   * Toast
   * ------------------------------------------------------------- */
  function toast(msg) {
    const box = $("#toasts");
    if (!box) return;
    const t = document.createElement("p");
    t.className = "toast";
    t.innerHTML = `${icone("check")}<span>${esc(msg)}</span>`;
    box.appendChild(t);
    setTimeout(() => t.classList.add("is-saindo"), 2400);
    setTimeout(() => t.remove(), 2800);
  }

  /* ---------------------------------------------------------------
   * Card de produto (vitrine, relacionados, favoritos)
   * ------------------------------------------------------------- */
  function preco(p) {
    return p.precoDe
      ? `<span class="preco"><s>${fmt(p.precoDe)}</s> <strong>${fmt(p.preco)}</strong></span>`
      : `<span class="preco"><strong>${fmt(p.preco)}</strong></span>`;
  }
  const parcelas = (v) => `ou 3x de ${fmt(v / 3)} sem juros`; // PROVISÓRIO

  function card(p, { lazy = true } = {}) {
    const li = document.createElement("li");
    li.className = "p-card";
    const selos = [
      p.novo ? `<span class="selo selo--novo">Novo</span>` : "",
      p.precoDe ? `<span class="selo selo--promo">-${Math.round((1 - p.preco / p.precoDe) * 100)}%</span>` : "",
    ].join("");
    li.innerHTML = `
      <a class="p-card__link" href="produto.html#${p.id}">
        <div class="p-card__img">
          <div class="p-card__lado p-card__lado--costas"></div>
          ${p.tipo === "tee" || p.tipo === "tee-logo" ? '<div class="p-card__lado p-card__lado--frente"></div>' : ""}
          <div class="p-card__selos">${selos}</div>
        </div>
        <div class="p-card__info">
          <p class="p-card__universo">${esc(p.universo)}</p>
          <h3 class="p-card__nome">${esc(p.nomeCurto)}</h3>
          ${preco(p)}
        </div>
      </a>
      <button class="fav" type="button" data-fav="${p.id}" aria-pressed="${favoritos.tem(p.id)}" aria-label="Favoritar ${esc(p.nome)}">${icone("coracao")}</button>
      <p class="p-card__cores" aria-label="${p.cores.length} cores">${p.cores.slice(0, 6).map((c) => `<i style="background:${L.corDe(p, c).hex}"></i>`).join("")}${p.cores.length > 6 ? `<span>+${p.cores.length - 6}</span>` : ""}</p>`;
    $(".p-card__lado--costas", li).appendChild(imagem(p, p.corPadrao, { lazy }));
    const frente = $(".p-card__lado--frente", li);
    if (frente) frente.appendChild(imagem(p, p.corPadrao, { lado: "frente", lazy }));
    return li;
  }

  document.addEventListener("click", (e) => {
    const f = e.target.closest("[data-fav]");
    if (f) { e.preventDefault(); favoritos.alternar(f.dataset.fav); }
  });

  /* ---------------------------------------------------------------
   * Pedidos de demonstração
   * ------------------------------------------------------------- */
  const pedidos = {
    lista: () => ler("pedidos", []),
    criar(dados) {
      const numero = "BZ" + String(Date.now()).slice(-6);
      const p = { numero, data: new Date().toISOString(), ...dados };
      salvar("pedidos", [p, ...pedidos.lista()].slice(0, 20));
      return p;
    },
    porNumero: (n) => pedidos.lista().find((p) => p.numero === n),
  };

  const conta = {
    dados: () => ler("conta", null),
    entrar: (d) => salvar("conta", d),
    sair: () => salvar("conta", null),
  };

  /* ---------------------------------------------------------------
   * Inicialização comum
   * ------------------------------------------------------------- */
  function iniciar() {
    montarTopo();
    montarRodape();
    atualizarContadores();
    sacola.aoMudar(() => { atualizarContadores(); if ($("#gaveta")?.open) renderGaveta(); });
    $$("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));

    $("#abrir-sacola")?.addEventListener("click", abrirGaveta);
    $("#fechar-gaveta")?.addEventListener("click", () => $("#gaveta").close());
    $("#gaveta")?.addEventListener("click", (e) => { if (e.target.id === "gaveta") e.target.close(); });

    // menu mobile
    const menu = $("#menu"), btn = $("#menu-btn");
    btn?.addEventListener("click", () => {
      const aberto = menu.classList.toggle("is-aberto");
      btn.setAttribute("aria-expanded", String(aberto));
    });
    $$("a", menu).forEach((a) => a.addEventListener("click", () => {
      menu.classList.remove("is-aberto"); btn.setAttribute("aria-expanded", "false");
    }));

    // link ativo no menu
    const pagina = document.body.dataset.pagina;
    const marcarAtivo = () => {
      const alvo = pagina === "vitrine" ? (location.hash.slice(1) || "") : pagina;
      $$("[data-nav]").forEach((a) => a.setAttribute("aria-current", String(a.dataset.nav === alvo)));
    };
    marcarAtivo();
    window.addEventListener("hashchange", marcarAtivo);

    // newsletter (sem envio real)
    $("#news")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = $("#news-email");
      if (!inp.checkValidity()) { inp.reportValidity(); return; }
      inp.value = "";
      toast("Anotado! Você vai saber dos próximos drops.");
    });

    // topo com borda ao rolar
    const topo = $("#topo");
    const onScroll = () => topo?.classList.toggle("is-rolado", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  window.Loja = {
    $, $$, fmt, esc, icone, imagem, card, preco, parcelas, toast, linhaItem,
    sacola, favoritos, pedidos, conta, opcoesFrete, mascaraCep, desconto,
    barraFreteGratis, abrirGaveta, BASE,
  };

  iniciar();
})();
