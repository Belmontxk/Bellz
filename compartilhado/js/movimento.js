/* Bellz — liga e desliga as animações do site
 * ------------------------------------------------------------------
 * As animações começam ligadas para todo mundo. Qualquer botão com o atributo
 * data-movimento alterna entre ligado e desligado, e a escolha fica salva no
 * navegador (localStorage "bellz-movimento").
 *
 * Desligado = classe "sem-movimento" no <html>. O CSS para as animações com
 * ".sem-movimento ..." e o JS pergunta com BellzMovimento.ligado().
 * Ao trocar, a página recebe o evento "bellz:movimento" ({ detail: { ligado } }).
 *
 * Carregue no <head>, antes dos estilos aparecerem, para não piscar animação.
 */
(() => {
  "use strict";
  const CHAVE = "bellz-movimento";
  const raiz = document.documentElement;
  let desligado = false;
  try { desligado = localStorage.getItem(CHAVE) === "off"; } catch (e) { /* sem armazenamento: fica ligado */ }
  raiz.classList.toggle("sem-movimento", desligado);

  const ligado = () => !raiz.classList.contains("sem-movimento");

  function atualizarBotoes() {
    const rotulo = ligado() ? "Pausar animações" : "Ligar animações";
    document.querySelectorAll("[data-movimento]").forEach((b) => {
      const texto = b.querySelector("[data-movimento-texto]");
      if (texto) texto.textContent = rotulo;
      else b.setAttribute("aria-label", rotulo);
      b.title = rotulo;
      b.classList.toggle("is-desligado", !ligado());
    });
  }

  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-movimento]")) return;
    const desligar = ligado();
    raiz.classList.toggle("sem-movimento", desligar);
    try { localStorage.setItem(CHAVE, desligar ? "off" : "on"); } catch (err) { /* ignora */ }
    atualizarBotoes();
    document.dispatchEvent(new CustomEvent("bellz:movimento", { detail: { ligado: !desligar } }));
  });
  document.addEventListener("DOMContentLoaded", atualizarBotoes);

  window.BellzMovimento = { ligado, atualizarBotoes };
})();
