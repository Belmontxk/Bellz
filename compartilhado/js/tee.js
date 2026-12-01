/*
 * Bellz — mockup de camiseta em SVG (compartilhado entre a landing page e a loja)
 * ------------------------------------------------------------------
 * BellzTee.criar({
 *   estampa: "goku",        // id da estampa em compartilhado/img/estampas/ (ou null)
 *   arte: "estampa",        // "estampa" | "logo" (logo Bellz grande nas costas)
 *   cor: "#141416",         // cor da camiseta
 *   lado: "costas",         // "costas" | "frente" (frente mostra o logo pequeno no peito)
 *   base: "../",            // caminho da página até a raiz do site ("../" em landing/ e loja/)
 *   corLogo: "#e25525",     // cor do logo (frente e arte "logo")
 *   grande: false,
 *   lazy: true,
 * })
 * BellzTee.pintar(el, "#3b3d42")
 */
(() => {
  "use strict";

  let seq = 0;
  const CORPO =
    "M206 30 C236 66 364 66 394 30 L474 56 C520 80 560 118 592 160 L530 268 L466 232 " +
    "L470 606 C384 628 216 628 130 606 L134 232 L70 268 L8 160 C40 118 80 80 126 56 Z";
  // costas: gola alta; frente: decote mais fundo
  const GOLA_COSTAS =
    "M206 30 C236 66 364 66 394 30 C382 22 370 18 358 16 C336 42 264 42 242 16 C230 18 218 22 206 30 Z";
  const GOLA_FRENTE =
    "M206 30 C226 96 374 96 394 30 C382 22 370 18 358 16 C340 70 260 70 242 16 C230 18 218 22 206 30 Z";
  const LINHA_COSTAS = "M206 30 C236 66 364 66 394 30";
  const LINHA_FRENTE = "M206 30 C226 96 374 96 394 30";

  function criar(o = {}) {
    const {
      estampa = null, arte = "estampa", cor = "#141416", lado = "costas",
      base = "../", corLogo = "#e25525", grande = false, lazy = true,
    } = o;
    const id = `bt${++seq}`;
    const frente = lado === "frente";
    const wrap = document.createElement("div");
    wrap.className = "tee" + (grande ? " tee--grande" : "") + (frente ? " tee--frente" : "");
    wrap.style.setProperty("--tee", cor);
    wrap.style.setProperty("--tee-logo", corLogo);

    let por_cima = "";
    if (frente) {
      por_cima = `<span class="tee__logo-peito logo-mask" aria-hidden="true"></span>`;
    } else if (arte === "logo") {
      por_cima = `<span class="tee__logo-costas logo-mask" aria-hidden="true"></span>`;
    } else if (estampa) {
      por_cima = `<img class="tee__arte" src="${base}compartilhado/img/estampas/${estampa}.webp" alt=""${lazy ? ' loading="lazy"' : ""} decoding="async">`;
    }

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
        <path class="tee__corpo" d="${CORPO}" filter="url(#${id}-sombra)"/>
        <path d="${CORPO}" fill="url(#${id}-lados)"/>
        <path d="${CORPO}" fill="url(#${id}-luz)"/>
        <path d="${CORPO}" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="2"/>
        <path d="${frente ? GOLA_FRENTE : GOLA_COSTAS}" fill="#000" fill-opacity=".45"/>
        <path d="${frente ? LINHA_FRENTE : LINHA_COSTAS}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="6"/>
        <g fill="none" stroke="#000" stroke-opacity=".22" stroke-width="3" stroke-linecap="round">
          <path d="M134 232 C140 170 142 110 136 60"/>
          <path d="M466 232 C460 170 458 110 464 60"/>
          <path d="M150 560 C210 540 250 560 290 548" stroke-opacity=".12"/>
          <path d="M330 590 C380 570 420 584 452 570" stroke-opacity=".12"/>
        </g>
      </svg>
      ${por_cima}
    `;
    return wrap;
  }

  function pintar(el, cor) {
    el.style.setProperty("--tee", cor);
  }

  window.BellzTee = { criar, pintar };
})();
