/* Bellz Loja — página da sacola. Guarda CEP, frete e cupom para o checkout. */
(() => {
  "use strict";
  const { $, fmt, linhaItem, sacola, opcoesFrete, mascaraCep, desconto, barraFreteGratis } = window.Loja;
  const L = window.BELLZ_LOJA;

  // escolhas que o checkout reaproveita (sessionStorage, com fallback em memória)
  const sessao = {
    ler() { try { return JSON.parse(sessionStorage.getItem("bellz:checkout") || "{}"); } catch { return sessao._m || {}; } },
    salvar(v) { sessao._m = v; try { sessionStorage.setItem("bellz:checkout", JSON.stringify(v)); } catch { /* só memória */ } },
  };
  const escolha = sessao.ler();

  function render() {
    const itens = sacola.itens();
    $("#com-itens").hidden = !itens.length;
    $("#sem-itens").hidden = !!itens.length;
    if (!itens.length) return;

    const ul = $("#lista");
    ul.innerHTML = "";
    itens.forEach((i) => ul.appendChild(linhaItem(i)));

    const sub = sacola.subtotal();
    $("#frete-gratis").innerHTML = barraFreteGratis(sub);

    // frete
    const ops = escolha.cep ? opcoesFrete(escolha.cep, sub) : null;
    $("#fretes").innerHTML = ops ? ops.map((o) => `
      <label class="radio-card">
        <input type="radio" name="frete" value="${o.id}" ${o.id === (escolha.frete || "pac") ? "checked" : ""}>
        <span><strong>${o.nome}</strong><small>${o.prazo}</small></span>
        <span class="radio-card__valor ${o.valor ? "" : "gratis"}">${o.valor ? fmt(o.valor) : "Grátis"}</span>
      </label>`).join("") : "";
    const freteSel = ops ? ops.find((o) => o.id === (escolha.frete || "pac")) : null;

    const desc = desconto(escolha.cupom, sub);
    $("#r-subtotal").textContent = fmt(sub);
    $("#r-desconto-linha").hidden = !desc;
    $("#r-desconto").textContent = `− ${fmt(desc)}`;
    $("#r-frete").textContent = freteSel ? (freteSel.valor ? fmt(freteSel.valor) : "Grátis") : "Calcule abaixo";
    $("#r-total").textContent = fmt(sub - desc + (freteSel ? freteSel.valor : 0));
  }

  const cep = $("#cep");
  cep.value = escolha.cep || "";
  cep.addEventListener("input", () => (cep.value = mascaraCep(cep.value)));
  $("#form-frete").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!opcoesFrete(cep.value, 0)) { cep.setAttribute("aria-invalid", "true"); cep.focus(); return; }
    cep.removeAttribute("aria-invalid");
    escolha.cep = cep.value; escolha.frete = escolha.frete || "pac";
    sessao.salvar(escolha); render();
  });
  $("#fretes").addEventListener("change", (e) => { escolha.frete = e.target.value; sessao.salvar(escolha); render(); });

  const cupom = $("#cupom"), msg = $("#cupom-msg");
  if (escolha.cupom) { cupom.value = escolha.cupom; msg.textContent = `Cupom ${escolha.cupom} aplicado.`; msg.className = "cupom-msg ok"; }
  $("#form-cupom").addEventListener("submit", (e) => {
    e.preventDefault();
    const c = cupom.value.trim().toUpperCase();
    if (L.CUPONS[c]) {
      escolha.cupom = c; msg.textContent = `Cupom ${c} aplicado: ${L.CUPONS[c] * 100}% de desconto.`; msg.className = "cupom-msg ok";
    } else {
      delete escolha.cupom; msg.textContent = "Esse cupom não existe ou expirou."; msg.className = "cupom-msg erro";
    }
    sessao.salvar(escolha); render();
  });

  sacola.aoMudar(render);
  render();
})();
