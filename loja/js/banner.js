/* Bellz Loja — banner deslizante da vitrine
 * ------------------------------------------------------------------
 * Os destaques ficam lado a lado numa faixa (#banner-trilho) que desliza para a
 * esquerda a cada TEMPO ms. Depois do último vem uma cópia do primeiro, e a faixa
 * volta ao começo sem animação: assim o loop sempre anda para o mesmo lado.
 *
 * Acessibilidade: para ao passar o mouse, com foco de teclado dentro, ao arrastar
 * e com a aba escondida; tem botão de pausa. Se as animações do site estiverem
 * desligadas (botão do rodapé, compartilhado/js/movimento.js), o banner fica parado
 * e, ao dar play, troca sem deslizar.
 * Para mudar textos e imagens, edite os slides em loja/index.html.
 */
(() => {
  "use strict";
  const { $, imagem } = window.Loja;
  const L = window.BELLZ_LOJA;
  const secao = $("#banner");
  if (!secao) return;

  const TEMPO = 6000;      // tempo de cada destaque (ms)
  const ARRASTE_MIN = 60;  // px arrastados para trocar de destaque
  const janela = $("#banner-janela");
  const trilho = $("#banner-trilho");
  const pad = (v) => String(v).padStart(2, "0");
  const movimento = () => (window.BellzMovimento ? window.BellzMovimento.ligado() : true);

  /* ---------- visuais montados por JS ---------- */
  [["makima", "grafite"], ["goku", "preto"], ["luffy-g5", "roxo"]].forEach(([id, cor], k) => {
    const d = document.createElement("div");
    d.className = `banner__tee banner__tee--${k}`;
    d.appendChild(imagem(L.porId(id), cor, { lazy: false }));
    $("#banner-vitrine").appendChild(d);
  });
  [["zoro", "preto"], ["sailor-moon", "roxo"], ["nezuko", "vinho"]].forEach(([id, cor]) => {
    const d = document.createElement("div");
    d.appendChild(imagem(L.porId(id), cor));
    $("#banner-misterio").appendChild(d);
  });
  $("#banner-cores").innerHTML = window.BONES.slice(0, 9).map((b) => `<span style="background:${b.hex}"></span>`).join("");

  /* ---------- contagem do Drop 02 ---------- */
  const alvo = new Date(L.DROP02_EM).getTime();
  const campos = {};
  secao.querySelectorAll("#contagem [data-c]").forEach((b) => { campos[b.dataset.c] = b; });
  function contar() {
    let s = Math.max(0, Math.floor((alvo - Date.now()) / 1000));
    const d = Math.floor(s / 86400); s -= d * 86400;
    const h = Math.floor(s / 3600); s -= h * 3600;
    const m = Math.floor(s / 60); s -= m * 60;
    campos.d.textContent = pad(d); campos.h.textContent = pad(h);
    campos.m.textContent = pad(m); campos.s.textContent = pad(s);
  }
  if (!Number.isNaN(alvo)) { contar(); setInterval(contar, 1000); }

  /* ---------- "Quero saber" leva ao cadastro do rodapé ---------- */
  secao.addEventListener("click", (e) => {
    if (!e.target.closest("[data-ir-news]")) return;
    e.preventDefault();
    const campo = $("#news-email");
    if (!campo) return;
    campo.scrollIntoView({ behavior: movimento() ? "smooth" : "auto", block: "center" });
    setTimeout(() => campo.focus({ preventScroll: true }), movimento() ? 450 : 0);
  });

  /* ---------- faixa e cópia do primeiro destaque ---------- */
  const slides = [...trilho.children];
  const n = slides.length;
  const copia = slides[0].cloneNode(true);
  copia.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  copia.removeAttribute("aria-label");
  copia.removeAttribute("role");
  copia.removeAttribute("aria-roledescription");
  trilho.appendChild(copia);
  const todos = [...slides, copia];

  let i = 0;
  let pausadoPeloUsuario = !movimento();
  const pausas = new Set(); // mouse, foco, arraste, aba
  let timer = 0;
  let volta = 0;

  /* ---------- controles ---------- */
  const controles = $("#banner-controles");
  const btnPausa = $("#banner-pausa");
  const contador = $("#banner-contador");
  const caixaPontos = $("#banner-pontos");
  caixaPontos.innerHTML = slides.map((s, k) => {
    const nome = (s.getAttribute("aria-label") || "").replace(/^\d+ de \d+: /, "");
    return `<button type="button" class="banner__ponto" aria-label="Ir para o destaque ${k + 1}: ${nome}"></button>`;
  }).join("");
  const pontos = [...caixaPontos.children];
  controles.hidden = false;

  function posicionar(animar) {
    trilho.classList.toggle("com-anim", animar && movimento());
    trilho.style.transform = `translateX(${-i * 100}%)`;
  }
  function atualizar() {
    const atual = i % n;
    todos.forEach((s, k) => {
      const ativo = k === i;
      s.inert = !ativo;
      s.setAttribute("aria-hidden", String(!ativo));
    });
    pontos.forEach((p, k) => p.setAttribute("aria-current", String(k === atual)));
    contador.textContent = `${pad(atual + 1)} / ${pad(n)}`;
  }
  // saiu da cópia do primeiro: volta ao primeiro de verdade, sem animação
  function voltarAoInicio() {
    clearTimeout(volta);
    if (i !== n) return;
    i = 0;
    posicionar(false);
    void trilho.offsetWidth;
    atualizar();
  }
  function agendar() {
    clearTimeout(timer);
    if (pausadoPeloUsuario || pausas.size) return;
    timer = setTimeout(() => ir(i + 1), TEMPO);
  }
  function ir(k, peloUsuario) {
    voltarAoInicio();
    if (k < 0) { i = n; posicionar(false); void trilho.offsetWidth; k = n - 1; }
    i = Math.min(k, n);
    posicionar(true);
    atualizar();
    if (peloUsuario) trilho.setAttribute("aria-live", "polite");
    if (i === n) {
      if (!movimento()) voltarAoInicio();
      else volta = setTimeout(voltarAoInicio, 900); // reserva, caso o transitionend não chegue
    }
    agendar();
  }
  trilho.addEventListener("transitionend", (e) => {
    if (e.target === trilho && e.propertyName === "transform") voltarAoInicio();
  });

  function pausar(motivo, sim) {
    if (sim) pausas.add(motivo); else pausas.delete(motivo);
    agendar();
  }
  function mostrarPausa() {
    btnPausa.setAttribute("aria-pressed", String(pausadoPeloUsuario));
    btnPausa.setAttribute("aria-label", pausadoPeloUsuario ? "Retomar destaques" : "Pausar destaques");
  }

  $("#banner-ant").addEventListener("click", () => ir((i % n) - 1, true));
  $("#banner-prox").addEventListener("click", () => ir((i % n) + 1, true));
  pontos.forEach((p, k) => p.addEventListener("click", () => ir(k, true)));
  btnPausa.addEventListener("click", () => {
    pausadoPeloUsuario = !pausadoPeloUsuario;
    mostrarPausa();
    trilho.setAttribute("aria-live", pausadoPeloUsuario ? "polite" : "off");
    agendar();
  });
  controles.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); ir((i % n) - 1, true); }
    if (e.key === "ArrowRight") { e.preventDefault(); ir((i % n) + 1, true); }
  });

  secao.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") pausar("mouse", true); });
  secao.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") pausar("mouse", false); });
  secao.addEventListener("focusin", (e) => pausar("foco", e.target.matches(":focus-visible")));
  secao.addEventListener("focusout", (e) => { if (!secao.contains(e.relatedTarget)) pausar("foco", false); });
  document.addEventListener("visibilitychange", () => pausar("aba", document.hidden));
  // desligaram as animações do site: o banner para
  document.addEventListener("bellz:movimento", (e) => {
    if (e.detail.ligado) return;
    voltarAoInicio();
    pausadoPeloUsuario = true;
    mostrarPausa();
    posicionar(false);
    agendar();
  });

  /* ---------- arrastar com o mouse ou o dedo ---------- */
  let x0 = 0, y0 = 0, dx = 0, apertado = false, arrastando = false, engolirClique = false;
  janela.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    apertado = true; arrastando = false; dx = 0; x0 = e.clientX; y0 = e.clientY;
  });
  janela.addEventListener("pointermove", (e) => {
    if (!apertado) return;
    dx = e.clientX - x0;
    if (!arrastando) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - y0)) return;
      arrastando = true;
      voltarAoInicio();
      if (dx > 0 && i === 0) i = n; // puxando para a direita no primeiro: usa a cópia
      janela.setPointerCapture?.(e.pointerId);
      janela.classList.add("is-arrastando");
      trilho.classList.remove("com-anim");
      pausar("arraste", true);
    }
    trilho.style.transform = `translateX(calc(${-i * 100}% + ${dx}px))`;
  });
  function soltar() {
    if (!apertado) return;
    apertado = false;
    if (!arrastando) return;
    arrastando = false;
    engolirClique = true;
    setTimeout(() => { engolirClique = false; }, 0);
    janela.classList.remove("is-arrastando");
    pausas.delete("arraste");
    if (dx < -ARRASTE_MIN) ir(i + 1, true);
    else if (dx > ARRASTE_MIN) ir(i - 1, true);
    else { posicionar(true); if (i === n) volta = setTimeout(voltarAoInicio, 900); agendar(); }
  }
  janela.addEventListener("pointerup", soltar);
  janela.addEventListener("pointercancel", soltar);
  janela.addEventListener("lostpointercapture", soltar);
  // um arraste que termina em cima de um link não abre o link
  janela.addEventListener("click", (e) => {
    if (engolirClique) { e.preventDefault(); e.stopPropagation(); }
    engolirClique = false;
  }, true);
  janela.addEventListener("dragstart", (e) => e.preventDefault());

  /* ---------- começa ---------- */
  trilho.setAttribute("aria-live", pausadoPeloUsuario ? "polite" : "off");
  mostrarPausa();
  posicionar(false);
  atualizar();
  agendar();
})();
