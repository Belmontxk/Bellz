/* Bellz — interações do site (sem dependências) */
(() => {
  "use strict";

  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const CORES = window.CORES_CAMISETA;
  const CATALOGO = window.CATALOGO;
  const BONES = window.BONES;

  /* ---------------------------------------------------------------
   * Camiseta em SVG: corpo recolorível + sombras + estampa por cima
   * ------------------------------------------------------------- */
  let teeSeq = 0;
  const TEE_CORPO =
    "M206 30 C236 66 364 66 394 30 L474 56 C520 80 560 118 592 160 L530 268 L466 232 " +
    "L470 606 C384 628 216 628 130 606 L134 232 L70 268 L8 160 C40 118 80 80 126 56 Z";
  const TEE_GOLA =
    "M206 30 C236 66 364 66 394 30 C382 22 370 18 358 16 C336 42 264 42 242 16 C230 18 218 22 206 30 Z";

  function criarTee(item, corId, { grande = false } = {}) {
    const id = `t${++teeSeq}`;
    const wrap = document.createElement("div");
    wrap.className = "tee" + (grande ? " tee--grande" : "");
    wrap.style.setProperty("--tee", CORES[corId].hex);
    wrap.innerHTML = `
      <svg viewBox="0 0 600 640" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="${id}-lados" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stop-color="#000" stop-opacity=".45"/>
            <stop offset=".2" stop-color="#000" stop-opacity="0"/>
            <stop offset=".8" stop-color="#000" stop-opacity="0"/>
            <stop offset="1" stop-color="#000" stop-opacity=".45"/>
          </linearGradient>
          <radialGradient id="${id}-luz" cx=".5" cy=".28" r=".6">
            <stop offset="0" stop-color="#fff" stop-opacity=".09"/>
            <stop offset="1" stop-color="#fff" stop-opacity="0"/>
          </radialGradient>
          <filter id="${id}-sombra" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#000" flood-opacity=".55"/>
          </filter>
        </defs>
        <path class="tee__corpo" d="${TEE_CORPO}" filter="url(#${id}-sombra)"/>
        <path d="${TEE_CORPO}" fill="url(#${id}-lados)"/>
        <path d="${TEE_CORPO}" fill="url(#${id}-luz)"/>
        <path d="${TEE_CORPO}" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="2"/>
        <path d="${TEE_GOLA}" fill="#000" fill-opacity=".45"/>
        <path d="M206 30 C236 66 364 66 394 30" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="6"/>
        <g fill="none" stroke="#000" stroke-opacity=".22" stroke-width="3" stroke-linecap="round">
          <path d="M134 232 C140 170 142 110 136 60"/>
          <path d="M466 232 C460 170 458 110 464 60"/>
          <path d="M150 560 C210 540 250 560 290 548" stroke-opacity=".12"/>
          <path d="M330 590 C380 570 420 584 452 570" stroke-opacity=".12"/>
        </g>
      </svg>
      <img class="tee__arte" src="assets/img/estampas/${item.id}.webp" alt="" loading="lazy" decoding="async">
    `;
    return wrap;
  }

  function pintarTee(teeEl, corId) {
    teeEl.style.setProperty("--tee", CORES[corId].hex);
  }

  /* ---------------------------------------------------------------
   * Catálogo: filtros + grade
   * ------------------------------------------------------------- */
  const grade = $("#grade");
  const filtros = $("#filtros");

  function renderFiltros() {
    const contagem = CATALOGO.reduce((acc, it) => ((acc[it.universo] = (acc[it.universo] || 0) + 1), acc), {});
    const universos = Object.keys(contagem).sort((a, b) => contagem[b] - contagem[a] || a.localeCompare(b));
    const lista = [["Todos", CATALOGO.length], ...universos.map((u) => [u, contagem[u]])];
    filtros.innerHTML = "";
    lista.forEach(([nome, n], i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.dataset.universo = nome;
      b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.innerHTML = `${nome}<span class="chip__n">${n}</span>`;
      filtros.appendChild(b);
    });
  }

  function renderGrade(universo = "Todos") {
    const itens = universo === "Todos" ? CATALOGO : CATALOGO.filter((i) => i.universo === universo);
    grade.innerHTML = "";
    itens.forEach((item) => {
      const li = document.createElement("li");
      li.className = "card";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card__botao";
      btn.setAttribute("aria-label", `${item.nome} — ${item.universo}. Ver detalhes`);
      const palco = document.createElement("div");
      palco.className = "card__palco";
      palco.appendChild(criarTee(item, item.cor));
      btn.appendChild(palco);
      btn.insertAdjacentHTML(
        "beforeend",
        `<div class="card__info">
           <div>
             <p class="card__universo">${item.universo}</p>
             <h3 class="card__nome">${item.nome}</h3>
           </div>
           <span class="card__ver" aria-hidden="true">→</span>
         </div>`
      );
      btn.addEventListener("click", () => abrirModal(item));
      li.appendChild(btn);
      li.insertAdjacentHTML(
        "beforeend",
        `<div class="card__cores" aria-hidden="true">${Object.values(CORES)
          .map((c) => `<i style="background:${c.hex}"></i>`)
          .join("")}</div>`
      );
      grade.appendChild(li);
    });
  }

  filtros.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    $$(".chip", filtros).forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
    renderGrade(chip.dataset.universo);
  });

  /* ---------------------------------------------------------------
   * Modal da estampa
   * ------------------------------------------------------------- */
  const modal = $("#modal");
  const modalTeeSlot = $(".modal__preview", modal);
  const modalCores = $("#modal-cores");

  function radioGroup(container, onChange) {
    container.addEventListener("click", (e) => {
      const r = e.target.closest('[role="radio"]');
      if (!r) return;
      $$('[role="radio"]', container).forEach((x) => x.setAttribute("aria-checked", String(x === r)));
      onChange && onChange(r);
    });
    container.addEventListener("keydown", (e) => {
      const radios = $$('[role="radio"]', container);
      const i = radios.indexOf(document.activeElement);
      if (i < 0) return;
      const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      const next = radios[(i + dir + radios.length) % radios.length];
      next.focus();
      next.click();
    });
  }

  function abrirModal(item) {
    $("#modal-universo").textContent = item.universo;
    $("#modal-nome").textContent = item.nome;
    $("#modal-cor-nome").textContent = CORES[item.cor].nome;

    modalTeeSlot.innerHTML = "";
    const tee = criarTee(item, item.cor, { grande: true });
    $(".tee__arte", tee).alt = `Estampa ${item.nome} (${item.universo}) aplicada na camiseta`;
    $(".tee__arte", tee).loading = "eager";
    modalTeeSlot.appendChild(tee);

    modalCores.innerHTML = "";
    Object.entries(CORES).forEach(([id, c]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "swatch";
      b.style.setProperty("--sw", c.hex);
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(id === item.cor));
      b.setAttribute("aria-label", c.nome);
      b.dataset.cor = id;
      modalCores.appendChild(b);
    });

    if (typeof modal.showModal === "function") modal.showModal();
    else modal.setAttribute("open", "");
  }

  radioGroup(modalCores, (r) => {
    pintarTee($(".tee", modalTeeSlot), r.dataset.cor);
    $("#modal-cor-nome").textContent = CORES[r.dataset.cor].nome;
  });
  radioGroup($(".tamanhos", modal));

  $("#modal-fechar").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });
  $("#modal-cta").addEventListener("click", () => modal.close());

  /* ---------------------------------------------------------------
   * Bonés
   * ------------------------------------------------------------- */
  const boneImg = $("#bone-img");
  const boneNome = $("#bone-nome");
  const boneSw = $("#bone-swatches");

  BONES.forEach((b, i) => {
    const s = document.createElement("button");
    s.type = "button";
    s.className = "swatch";
    s.style.setProperty("--sw", b.hex);
    s.setAttribute("role", "radio");
    s.setAttribute("aria-checked", String(i === 0));
    s.setAttribute("aria-label", b.nome);
    s.dataset.id = b.id;
    boneSw.appendChild(s);
    // pré-carrega para a troca ficar instantânea
    const pre = new Image();
    pre.src = `assets/img/bones/${b.id}.webp`;
  });

  radioGroup(boneSw, (r) => {
    const b = BONES.find((x) => x.id === r.dataset.id);
    boneImg.classList.add("is-trocando");
    setTimeout(() => {
      boneImg.src = `assets/img/bones/${b.id}.webp`;
      boneImg.alt = `Boné Bellz na cor ${b.nome}`;
      boneNome.textContent = b.nome;
      boneImg.classList.remove("is-trocando");
    }, 140);
  });

  /* ---------------------------------------------------------------
   * Logo em 16 cores (paleta do manual)
   * ------------------------------------------------------------- */
  const PALETA = [
    "#e25525", "#e74a4a", "#823838", "#f28c28", "#fbb040", "#e8541e",
    "#8a8a2e", "#bdc31b", "#dcdc50", "#145a5a", "#127070", "#19559f",
    "#1a8ac4", "#d9187a", "#a0397e", "#ffffff",
  ];
  const coresSec = $(".cores");
  const chips = $("#cores-chips");
  chips.innerHTML = PALETA.map((c, i) => `<i style="--c:${c}" class="${i === 0 ? "is-ativo" : ""}"></i>`).join("");
  $("#cores-contador").textContent = PALETA.length;
  let corIdx = 0;
  const trocarCor = () => {
    corIdx = (corIdx + 1) % PALETA.length;
    coresSec.style.setProperty("--cor-atual", PALETA[corIdx]);
    $$("i", chips).forEach((el, i) => el.classList.toggle("is-ativo", i === corIdx));
  };
  // gira sozinho enquanto a seção está na tela; um toque assume o controle
  let autoCor = null;
  let manual = false;
  const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  $("#cores-logo").addEventListener("click", () => {
    manual = true;
    clearInterval(autoCor);
    autoCor = null;
    trocarCor();
  });
  if (!semMovimento && "IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !manual && autoCor === null) autoCor = setInterval(trocarCor, 1400);
      else if (!en.isIntersecting && autoCor) { clearInterval(autoCor); autoCor = null; }
    }, { threshold: 0.4 }).observe(coresSec);
  }

  /* ---------------------------------------------------------------
   * Header: menu mobile, sombra ao rolar, link ativo
   * ------------------------------------------------------------- */
  const topo = $("#topo");
  const menu = $("#menu");
  const menuBtn = $("#menu-btn");

  function fecharMenu() {
    menu.classList.remove("is-aberto");
    menuBtn.setAttribute("aria-expanded", "false");
  }
  menuBtn.addEventListener("click", () => {
    const aberto = menu.classList.toggle("is-aberto");
    menuBtn.setAttribute("aria-expanded", String(aberto));
  });
  $$("a", menu).forEach((a) => a.addEventListener("click", fecharMenu));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharMenu(); });

  const onScroll = () => topo.classList.toggle("is-rolado", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const linksMenu = $$('.menu a[href^="#"]:not(.menu__cta)');
  if ("IntersectionObserver" in window) {
    const ativo = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          linksMenu.forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === `#${en.target.id}`)));
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ["inicio", "colecao", "bones", "lookbook", "manifesto", "contato"].forEach((id) => ativo.observe(document.getElementById(id)));

    // entrada suave das seções
    const rev = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visivel"); rev.unobserve(en.target); }
      }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    $$(".secao__cabeca, .bones__vitrine, .bones__info, .mosaico__item, .manifesto__intro, .pilar, .valor, .contato")
      .forEach((el) => { el.classList.add("revelar"); rev.observe(el); });
  }

  /* links ainda sem destino (Instagram, WhatsApp, e-mail) */
  $$("[data-placeholder]").forEach((a) =>
    a.addEventListener("click", (e) => {
      if (a.getAttribute("href") === "#") e.preventDefault();
    })
  );

  $("#ano").textContent = new Date().getFullYear();

  /* init */
  renderFiltros();
  renderGrade();
})();
