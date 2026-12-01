/*
 * Bellz Loja — tabelas de medidas
 * ⚠ PROVISÓRIO: medidas de exemplo. Trocar pelas medidas reais das peças.
 */
window.BELLZ_MEDIDAS = {
  camisetas: {
    colunas: ["Tamanho", "Largura (cm)", "Comprimento (cm)", "Manga (cm)"],
    linhas: [
      ["P", "50", "70", "20"],
      ["M", "53", "72", "21"],
      ["G", "56", "74", "22"],
      ["GG", "59", "76", "23"],
      ["XG", "62", "78", "24"],
    ],
    dica: "Meça uma camiseta que você já usa, deitada numa superfície lisa: largura de axila a axila, comprimento do ombro até a barra.",
  },
  moletons: {
    colunas: ["Tamanho", "Largura (cm)", "Comprimento (cm)", "Manga (cm)"],
    linhas: [
      ["P", "54", "66", "60"],
      ["M", "57", "68", "62"],
      ["G", "60", "70", "64"],
      ["GG", "63", "72", "66"],
    ],
    dica: "O moletom tem caimento levemente amplo. Se gosta dele mais justo, escolha um tamanho abaixo.",
  },
  bones: {
    colunas: ["Tamanho", "Circunferência"],
    linhas: [["Único", "55 a 61 cm (regulável)"]],
    dica: "Ajuste no fecho snapback atrás.",
  },
};

window.tabelaMedidas = (categoria) => {
  const t = window.BELLZ_MEDIDAS[categoria];
  if (!t) return "";
  return `<div class="tabela-wrap"><table class="tabela">
    <thead><tr>${t.colunas.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead>
    <tbody>${t.linhas.map((l) => `<tr>${l.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join("")}</tr>`).join("")}</tbody>
  </table></div><p class="nota">${t.dica} Medidas provisórias.</p>`;
};
