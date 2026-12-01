/*
 * Bellz Loja — checkout em 3 etapas (DEMONSTRAÇÃO: nada é cobrado, nada é enviado).
 * Não há campos de cartão: quando o time ativar um meio de pagamento,
 * os dados de pagamento devem ser coletados pelo próprio provedor.
 */
(() => {
  "use strict";
  const { $, $$, fmt, esc, icone, imagem, sacola, pedidos, conta, opcoesFrete, mascaraCep, desconto } = window.Loja;
  const L = window.BELLZ_LOJA;
  const DESCONTO_PIX = 0.05; // PROVISÓRIO

  const sessao = {
    ler() { try { return JSON.parse(sessionStorage.getItem("bellz:checkout") || "{}"); } catch { return {}; } },
    salvar(v) { try { sessionStorage.setItem("bellz:checkout", JSON.stringify(v)); } catch { /* ok */ } },
  };
  const escolha = sessao.ler();
  let passo = 1;
  const pagamento = () => $('input[name="pag"]:checked').value;

  $("#ico-aviso").innerHTML = icone("cadeado");

  if (!sacola.itens().length) {
    $("#checkout").hidden = true; $("#passos").hidden = true; $("#sem-itens").hidden = false;
    return;
  }

  /* ---------- pré-preenchimento ---------- */
  const c = conta.dados();
  if (c) { $("#email").value = c.email || ""; $("#nome").value = c.nome || ""; }
  if (escolha.cep) $("#cep").value = escolha.cep;

  /* ---------- máscaras ---------- */
  $("#cep").addEventListener("input", (e) => { e.target.value = mascaraCep(e.target.value); renderFretes(); });
  $("#cel").addEventListener("input", (e) => {
    const n = e.target.value.replace(/\D/g, "").slice(0, 11);
    e.target.value = n.length > 6 ? `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}` : n.length > 2 ? `(${n.slice(0, 2)}) ${n.slice(2)}` : n;
  });

  /* ---------- totais ---------- */
  function freteAtual() {
    const ops = opcoesFrete($("#cep").value, sacola.subtotal());
    return ops ? ops.find((o) => o.id === (escolha.frete || "pac")) : null;
  }
  function totais() {
    const sub = sacola.subtotal();
    const cupom = desconto(escolha.cupom, sub);
    const base = sub - cupom;
    const pix = passo === 3 && pagamento() === "pix" ? base * DESCONTO_PIX : 0;
    const frete = freteAtual();
    return { sub, cupom, pix, frete, total: base - pix + (frete ? frete.valor : 0) };
  }

  function renderResumo() {
    const ul = $("#r-itens");
    ul.innerHTML = "";
    sacola.itens().forEach((i) => {
      const p = L.porId(i.id);
      const li = document.createElement("li");
      const mini = document.createElement("div");
      mini.className = "mini";
      mini.appendChild(imagem(p, i.cor));
      li.appendChild(mini);
      li.insertAdjacentHTML("beforeend", `<p>${esc(p.nomeCurto)}<span>${esc(L.corDe(p, i.cor).nome)} · ${esc(i.tamanho)} · ${i.qtd}x</span></p><strong>${fmt(p.preco * i.qtd)}</strong>`);
      ul.appendChild(li);
    });
    const t = totais();
    $("#r-subtotal").textContent = fmt(t.sub);
    const desc = t.cupom + t.pix;
    $("#r-desconto-linha").hidden = !desc;
    $("#r-desconto-nome").textContent = [t.cupom && `Cupom ${escolha.cupom}`, t.pix && "Pix"].filter(Boolean).join(" + ");
    $("#r-desconto").textContent = `− ${fmt(desc)}`;
    $("#r-frete").textContent = t.frete ? (t.frete.valor ? fmt(t.frete.valor) : "Grátis") : "—";
    $("#r-total").textContent = fmt(t.total);

    const base = t.sub - t.cupom + (t.frete ? t.frete.valor : 0);
    $("#v-pix").textContent = fmt(base - (t.sub - t.cupom) * DESCONTO_PIX);
    $("#v-cartao").textContent = `3x ${fmt(base / 3)}`;
    $("#v-boleto").textContent = fmt(base);
  }

  function renderFretes() {
    const ops = opcoesFrete($("#cep").value, sacola.subtotal());
    $("#fretes").innerHTML = ops ? ops.map((o) => `
      <label class="radio-card">
        <input type="radio" name="frete" value="${o.id}" ${o.id === (escolha.frete || "pac") ? "checked" : ""}>
        <span><strong>${o.nome}</strong><small>${o.prazo}</small></span>
        <span class="radio-card__valor ${o.valor ? "" : "gratis"}">${o.valor ? fmt(o.valor) : "Grátis"}</span>
      </label>`).join("") : `<p class="nota">Digite o CEP para ver as opções.</p>`;
    renderResumo();
  }
  $("#fretes").addEventListener("change", (e) => { escolha.frete = e.target.value; sessao.salvar(escolha); renderResumo(); });
  $("#f3").addEventListener("change", renderResumo);

  /* ---------- etapas ---------- */
  function validar(form) {
    let ok = true;
    $$("input[required], select[required]", form).forEach((inp) => {
      const valido = inp.checkValidity();
      inp.setAttribute("aria-invalid", String(!valido));
      const msg = inp.parentElement.querySelector(".erro-msg");
      if (msg) msg.hidden = valido;
      if (!valido && ok) { inp.focus(); ok = false; }
    });
    return ok;
  }

  function irPara(n, rolar = true) {
    passo = n;
    $$("[data-bloco]").forEach((b) => {
      const i = +b.dataset.bloco;
      b.classList.toggle("is-fechado", i !== n);
      const r = b.querySelector("[data-resumo]");
      if (r) r.hidden = i >= n;
    });
    $$("#passos li").forEach((li) => {
      const i = +li.dataset.passo;
      li.classList.toggle("is-atual", i === n);
      li.classList.toggle("is-feito", i < n);
      if (i === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    renderResumo();
    const bloco = $(`[data-bloco="${n}"]`);
    if (!rolar) return;
    bloco.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => bloco.querySelector("input, select")?.focus({ preventScroll: true }), 350);
  }

  function resumoBloco(n, html) {
    const r = $(`[data-bloco="${n}"] [data-resumo]`);
    r.innerHTML = `${html}<button type="button" class="bloco__editar" data-editar="${n}">Editar</button>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-editar]");
    if (b) irPara(+b.dataset.editar);
  });

  $("#f1").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validar(e.target)) return;
    resumoBloco(1, `${esc($("#nome").value)} · ${esc($("#email").value)}`);
    irPara(2);
  });
  $("#f2").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validar(e.target)) return;
    if (!freteAtual()) { $("#cep").focus(); return; }
    escolha.cep = $("#cep").value; sessao.salvar(escolha);
    const f = freteAtual();
    resumoBloco(2, `${esc($("#rua").value)}, ${esc($("#numero").value)} · ${esc($("#cidade").value)}/${esc($("#uf").value)} · ${f.nome} (${f.prazo})`);
    irPara(3);
  });
  $("#f3").addEventListener("submit", (e) => {
    e.preventDefault();
    const t = totais();
    const nomes = { pix: "Pix", cartao: "Cartão de crédito", boleto: "Boleto" };
    // guarda só o necessário para a página de confirmação e "Meus pedidos"
    const pedido = pedidos.criar({
      nome: $("#nome").value.trim().split(" ")[0],
      itens: sacola.itens(),
      subtotal: t.sub, desconto: t.cupom + t.pix, frete: t.frete.valor, total: t.total,
      envio: `${t.frete.nome} · ${t.frete.prazo}`,
      destino: `${$("#cidade").value}/${$("#uf").value}`,
      pagamento: nomes[pagamento()],
    });
    sacola.limpar();
    sessao.salvar({});
    location.href = `pedido.html#${pedido.numero}`;
  });

  renderFretes();
  irPara(1, false);
})();
