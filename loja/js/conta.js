/*
 * Bellz Loja — minha conta (DEMONSTRAÇÃO).
 * Login de mentira: guarda só nome e e-mail no navegador; a senha é descartada.
 * Favoritos e pedidos funcionam mesmo sem entrar.
 */
(() => {
  "use strict";
  const { $, $$, fmt, esc, card, conta, favoritos, pedidos, toast } = window.Loja;

  function validar(form) {
    let ok = true;
    $$("input[required]", form).forEach((inp) => {
      const v = inp.checkValidity();
      inp.setAttribute("aria-invalid", String(!v));
      inp.parentElement.querySelector(".erro-msg").hidden = v;
      if (!v && ok) { inp.focus(); ok = false; }
    });
    return ok;
  }

  $("#f-entrar").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validar(e.target)) return;
    const email = $("#e-email").value.trim();
    conta.entrar({ nome: email.split("@")[0], email });
    toast("Você entrou na sua conta");
    render();
  });
  $("#f-criar").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validar(e.target)) return;
    conta.entrar({ nome: $("#c-nome").value.trim(), email: $("#c-email").value.trim() });
    toast("Conta criada. Bem-vindo à Bellz!");
    render();
  });
  $("#sair").addEventListener("click", () => { conta.sair(); toast("Você saiu da conta"); render(); });

  /* ---------- abas ---------- */
  const ABAS = { pedidos: "aba-pedidos", favoritos: "aba-favoritos", dados: "aba-dados" };
  function abrirAba(nome) {
    Object.entries(ABAS).forEach(([n, id]) => {
      $(`#${id}`).setAttribute("aria-selected", String(n === nome));
      $(`#p-${n}`).hidden = n !== nome;
    });
  }
  Object.entries(ABAS).forEach(([n, id]) => $(`#${id}`).addEventListener("click", () => {
    history.replaceState(null, "", `#${n}`);
    abrirAba(n);
  }));

  function renderPedidos() {
    const lista = pedidos.lista();
    $("#p-pedidos").innerHTML = lista.length ? lista.map((p) => `
      <article class="pedido-card">
        <div class="pedido-card__topo">
          <strong>Pedido ${esc(p.numero)}</strong>
          <span class="status">Aguardando pagamento</span>
        </div>
        <p class="nota" style="margin:0">${new Date(p.data).toLocaleDateString("pt-BR")} · ${p.itens.reduce((s, i) => s + i.qtd, 0)} itens · ${esc(p.pagamento)}</p>
        <p style="display:flex;justify-content:space-between;gap:12px"><span>Total <strong>${fmt(p.total)}</strong></span><a href="pedido.html#${esc(p.numero)}">Ver pedido</a></p>
      </article>`).join("")
      : `<div class="vazio vazio--grande"><p class="vazio__titulo">Nenhum pedido ainda</p><p>Quando você finalizar uma compra, ela aparece aqui.</p><a class="btn btn--primario" href="index.html">Ir para a loja</a></div>`;
  }

  function renderFavoritos() {
    const ids = favoritos.lista();
    $("#n-fav").textContent = ids.length ? `(${ids.length})` : "";
    const ul = $("#lista-fav");
    ul.innerHTML = "";
    if (!ids.length) {
      ul.innerHTML = `<li class="vazio vazio--grande" style="grid-column:1/-1"><p class="vazio__titulo">Sem favoritos</p><p>Toque no coração de um produto para guardar aqui.</p><a class="btn btn--primario" href="index.html">Ver produtos</a></li>`;
      return;
    }
    ids.forEach((id) => ul.appendChild(card(window.BELLZ_LOJA.porId(id))));
  }

  function render() {
    const c = conta.dados();
    $("#entrar-area").hidden = !!c;
    $("#aba-dados").hidden = !c;
    $("#conta-titulo").textContent = c ? `Oi, ${c.nome}` : "Minha conta";
    if (c) $("#dados-txt").innerHTML = `${esc(c.nome)}<br>${esc(c.email)}`;
    renderPedidos();
    renderFavoritos();
    const h = location.hash.slice(1);
    abrirAba(ABAS[h] && (h !== "dados" || c) ? h : "pedidos");
  }

  // desfavoritar na própria lista
  document.addEventListener("click", (e) => { if (e.target.closest("[data-fav]")) setTimeout(renderFavoritos, 0); });
  window.addEventListener("hashchange", render);
  render();
})();
