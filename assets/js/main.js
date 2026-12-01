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
    ["inicio", "filme", "colecao", "bones", "lookbook", "manifesto", "contato"].forEach((id) => ativo.observe(document.getElementById(id)));

    // entrada suave das seções
    const rev = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visivel"); rev.unobserve(en.target); }
      }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    $$(".secao__cabeca, .filme__texto, .filme__palco, .bones__vitrine, .bones__info, .mosaico__item, .manifesto__intro, .pilar, .valor, .contato")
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

  /* =================================================================
   * GRAFITE — animações e detalhes
   * =============================================================== */
  const animar = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const temMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const CORES_SPRAY = ["#e25525", "#e53087", "#fbb040", "#c4ce3f", "#1a8ac4", "#ff8c00", "#d9187a"];

  // gerador pseudoaleatório estável (mesmo desenho a cada carregamento)
  const semente = (s) => () => ((s = Math.imul(48271, s) % 2147483647) & 0x7fffffff) / 2147483647;

  /* ---------- gotas escorrendo ---------- */
  $$("[data-drips]").forEach((el, k) => {
    const n = +el.dataset.drips;
    const base = parseFloat(el.dataset.dripsDelay || "0.6");
    const max = parseFloat(el.dataset.dripsMax || "60");
    const queda = parseFloat(el.dataset.dripsQueda || "110");
    const comPoca = el.dataset.dripsPoca !== "0";
    const rnd = semente(1234 + k * 97);

    // tudo dentro de um único container com o filtro de tinta, para se fundir
    const box = document.createElement("span");
    box.className = "gotas";
    box.setAttribute("aria-hidden", "true");
    box.style.setProperty("--alt", `${max + queda + 40}px`);
    if (comPoca) box.insertAdjacentHTML("beforeend", '<span class="gotas__poca"></span>');

    // posições espalhadas sem amontoar: uma por faixa horizontal
    const faixaX = 76 / n;
    for (let i = 0; i < n; i++) {
      // fica no miolo da sua faixa, para gotas vizinhas não se fundirem
      const x = 12 + faixaX * (i + 0.25 + rnd() * 0.5);
      const w = 6 + rnd() * 7;
      const h = 14 + rnd() * (max - 14);
      const atraso = base + rnd() * 1.1;
      const dur = 2.2 + rnd() * 2.2;
      const vars = `--x:${x.toFixed(1)}%;--w:${w.toFixed(1)}px;--h:${h.toFixed(0)}px;--atraso:${atraso.toFixed(2)}s;--dur:${dur.toFixed(2)}s`;
      box.insertAdjacentHTML("beforeend", `<span class="gota" style="${vars}"></span>`);
      // algumas gotas ficam pingando sem parar
      if (rnd() < 0.45) {
        const ciclo = 2.8 + rnd() * 3;
        box.insertAdjacentHTML("beforeend",
          `<span class="pingo" style="${vars};--ciclo:${ciclo.toFixed(2)}s;--queda:${(queda * (0.6 + rnd() * 0.4)).toFixed(0)}px"></span>`);
      }
    }
    el.appendChild(box);
    // gotas fora do hero só escorrem quando aparecem na tela
    if (!el.closest(".hero")) el.classList.add("gotas-pausadas");
  });

  /* ---------- manchas de spray atrás dos títulos ---------- */
  $$("[data-splat]").forEach((el, k) => {
    const cor = el.dataset.splat;
    const rnd = semente(777 + k * 31);
    let formas = `<circle cx="50" cy="50" r="27"/>`;
    for (let i = 0; i < 9; i++) {
      const a = rnd() * Math.PI * 2, d = 30 + rnd() * 20, r = 1.5 + rnd() * 5;
      formas += `<circle cx="${(50 + Math.cos(a) * d).toFixed(1)}" cy="${(50 + Math.sin(a) * d).toFixed(1)}" r="${r.toFixed(1)}"/>`;
    }
    for (let i = 0; i < 5; i++) {
      // pontas só para os lados e para baixo, para não cobrir o texto de cima
      const a = (-30 + rnd() * 240).toFixed(0), comp = 5 + rnd() * 9;
      formas += `<ellipse cx="${(50 + 26 + comp / 2).toFixed(1)}" cy="50" rx="${comp.toFixed(1)}" ry="${(2 + rnd() * 3).toFixed(1)}" transform="rotate(${a} 50 50)"/>`;
    }
    formas += `<rect x="${(44 + rnd() * 10).toFixed(1)}" y="60" width="4" height="${(18 + rnd() * 16).toFixed(1)}" rx="2"/>`;
    el.insertAdjacentHTML("afterbegin",
      `<svg class="splat" viewBox="0 0 100 100" aria-hidden="true" fill="${cor}">${formas}</svg>`);
  });

  /* ---------- gotas e rabiscos fora do hero esperam entrar na tela ---------- */
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.remove("gotas-pausadas");
      en.target.classList.add("is-visivel");
      obs.unobserve(en.target);
    }), { rootMargin: "0px 0px -10% 0px" });
    $$(".gotas-pausadas").forEach((el) => obs.observe(el));
    $$(".doodle:not(.doodle--auto)").forEach((el) => {
      if (!el.closest(".revelar")) obs.observe(el);
    });
  }

  /* ---------- cores das manchas dos cards ---------- */
  const pintarSplatsDosCards = () =>
    $$(".card", grade).forEach((c, i) => c.style.setProperty("--splat", CORES_SPRAY[i % CORES_SPRAY.length]));
  pintarSplatsDosCards();
  new MutationObserver(pintarSplatsDosCards).observe(grade, { childList: true });

  /* ---------- boné: quica e a sombra pega a cor ---------- */
  const palcoBone = $(".bones__palco");
  boneSw.addEventListener("click", (e) => {
    const s = e.target.closest(".swatch");
    if (!s) return;
    const b = BONES.find((x) => x.id === s.dataset.id);
    const escuro = ["preto", "cinza", "bordo"].includes(b.id);
    palcoBone.style.setProperty("--cap-sombra", escuro ? "var(--marca)" : b.hex);
    if (!animar) return;
    palcoBone.classList.remove("is-pulando");
    void palcoBone.offsetWidth;
    palcoBone.classList.add("is-pulando");
  });

  /* ---------- filme do Drop 01 ---------- */
  const filme = $(".filme");
  const video = $("#filme-video");
  const btnSom = $("#filme-som");
  const btnPlay = $("#filme-play");
  const barra = $("#filme-progresso");
  let assistindo = false; // a pessoa apertou play com som

  const tocar = () => video.play().catch(() => {});
  function definirSom(ligado) {
    video.muted = !ligado;
    btnSom.setAttribute("aria-pressed", String(ligado));
    $("#filme-som-texto").textContent = ligado ? "Som ligado" : "Ligar som";
    filme.classList.toggle("is-com-som", ligado);
  }
  btnPlay.addEventListener("click", () => {
    assistindo = true;
    video.currentTime = 0;
    video.loop = false;
    definirSom(true);
    tocar();
  });
  btnSom.addEventListener("click", () => {
    const ligar = video.muted;
    if (ligar) assistindo = true;
    definirSom(ligar);
    tocar();
  });
  video.addEventListener("click", () => (video.paused ? tocar() : video.pause()));
  video.addEventListener("timeupdate", () => {
    if (video.duration) barra.style.setProperty("--p", (video.currentTime / video.duration).toFixed(4));
  });
  video.addEventListener("ended", () => {
    // terminou com som: volta para o loop mudo
    assistindo = false;
    video.loop = true;
    definirSom(false);
    tocar();
  });

  // toca mudo quando aparece na tela e pausa quando sai (economiza bateria e dados)
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) {
        if (animar || assistindo) tocar();
      } else if (!video.paused) {
        video.pause();
      }
    }, { threshold: 0.35 }).observe(video);
  }

  if (!animar) return; // daqui pra baixo, só movimento

  /* ---------- parede de spray no hero ---------- */
  const hero = $(".hero");
  const canvas = $("#spray");
  const ctx = canvas.getContext("2d");
  let dpr = 1, rodando = false, ultimoToque = 0, corI = 0, passos = 0;

  function ajustarCanvas() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  ajustarCanvas();
  window.addEventListener("resize", ajustarCanvas);

  function borrifar(x, y, cor, raio = 26, densidade = 70) {
    ctx.fillStyle = cor;
    for (let i = 0; i < densidade; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = raio * Math.pow(Math.random(), 0.65);
      const s = Math.random() < 0.08 ? 3 : 1.6;
      ctx.globalAlpha = 0.4 + Math.random() * 0.5;
      ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, s, s);
    }
    ctx.globalAlpha = 1;
    ultimoToque = performance.now();
    if (!rodando) { rodando = true; requestAnimationFrame(desbotar); }
  }

  // a tinta some devagar, como se a parede secasse
  function desbotar(t) {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,.012)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    if (t - ultimoToque < 9000) requestAnimationFrame(desbotar);
    else { ctx.clearRect(0, 0, canvas.width, canvas.height); rodando = false; }
  }

  const ponto = (e) => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  let anterior = null;
  hero.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const [x, y] = ponto(e);
    if (++passos % 45 === 0) corI = (corI + 1) % CORES_SPRAY.length;
    const cor = CORES_SPRAY[corI];
    // preenche o caminho entre dois pontos para o traço não falhar
    if (anterior) {
      const dist = Math.hypot(x - anterior[0], y - anterior[1]);
      const n = Math.min(8, Math.ceil(dist / 12));
      for (let i = 1; i <= n; i++) {
        borrifar(anterior[0] + (x - anterior[0]) * (i / n), anterior[1] + (y - anterior[1]) * (i / n), cor, 24, 36);
      }
    } else borrifar(x, y, cor);
    anterior = [x, y];
  });
  hero.addEventListener("pointerleave", () => (anterior = null));
  // no toque, cada toque solta um jato
  hero.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" || e.target.closest("a, button")) return;
    const [x, y] = ponto(e);
    corI = (corI + 1) % CORES_SPRAY.length;
    for (let i = 0; i < 6; i++) borrifar(x, y, CORES_SPRAY[corI], 40, 90);
  });

  const dica = $("#spray-dica");
  $("#spray-dica-texto").textContent = temMouse ? "Passa o mouse no fundo e grafita" : "Toca no fundo pra grafitar";
  dica.hidden = false;

  // tag automática ao abrir a página: um rabisco de spray atrás do título
  (function tagDeAbertura() {
    const tit = $(".hero__titulo").getBoundingClientRect();
    const c = canvas.getBoundingClientRect();
    const x0 = tit.left - c.left - 20, y0 = tit.top - c.top + tit.height * 0.55;
    const larg = tit.width + 60;
    let i = 0;
    const passosTag = 70;
    (function passo() {
      for (let k = 0; k < 2; k++, i++) {
        const p = i / passosTag;
        const x = x0 + larg * p;
        const y = y0 + Math.sin(p * Math.PI * 3) * tit.height * 0.22 - p * 30;
        borrifar(x, y, p < 0.5 ? "#e53087" : "#fbb040", 34, 90);
      }
      if (i < passosTag) requestAnimationFrame(passo);
    })();
  })();

  /* ---------- cards: inclinação 3D seguindo o mouse ---------- */
  if (temMouse) {
    grade.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--ry", `${(px - 0.5) * 12}deg`);
      card.style.setProperty("--rx", `${(0.5 - py) * 10}deg`);
      card.style.setProperty("--mx", `${px * 100}%`);
      card.style.setProperty("--my", `${py * 100}%`);
    });
    grade.addEventListener("pointerout", (e) => {
      const card = e.target.closest(".card");
      if (card && !card.contains(e.relatedTarget)) {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      }
    });
  }

  /* ---------- palavras gigantes andando com a rolagem ---------- */
  const palavroes = $$(".palavrao");
  let agendado = false;
  function parallax() {
    agendado = false;
    const meio = window.innerHeight / 2;
    palavroes.forEach((p) => {
      const r = p.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      p.style.setProperty("--px", `${((r.top + r.height / 2) - meio) * parseFloat(p.dataset.velocidade)}px`);
    });
  }
  window.addEventListener("scroll", () => { if (!agendado) { agendado = true; requestAnimationFrame(parallax); } }, { passive: true });
  parallax();

  /* ---------- respingos de tinta ao clicar nos botões ---------- */
  document.addEventListener("click", (e) => {
    const alvo = e.target.closest(".btn--primario, .menu__cta, .card__botao, .swatch, .cores__logo");
    if (!alvo) return;
    const x = e.clientX || alvo.getBoundingClientRect().left + alvo.offsetWidth / 2;
    const y = e.clientY || alvo.getBoundingClientRect().top + alvo.offsetHeight / 2;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("span");
      s.className = "respingo";
      const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 60;
      s.style.cssText =
        `--x:${x}px;--y:${y}px;--s:${4 + Math.random() * 9}px;` +
        `--c:${CORES_SPRAY[(Math.random() * CORES_SPRAY.length) | 0]};` +
        `--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d + 20}px`;
      document.body.appendChild(s);
      s.addEventListener("animationend", () => s.remove());
    }
  });
})();
