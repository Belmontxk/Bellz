/*
 * Bellz — catálogo da loja
 * ------------------------------------------------------------------
 * Monta os produtos a partir de compartilhado/js/catalogo.js (estampas, cores e bonés),
 * que precisa ser carregado antes deste arquivo.
 *
 * ⚠ PROVISÓRIO: preços, tamanhos, frete e textos de tecido/cuidados foram
 *   colocados só para o design. O time precisa revisar tudo antes de vender.
 */
(() => {
  "use strict";

  const CORES = window.CORES_CAMISETA;
  const TAMANHOS_CAMISETA = ["P", "M", "G", "GG", "XG"];

  // Preços provisórios (R$)
  const PRECO = { camiseta: 89.9, camisetaLogo: 69.9, bone: 79.9, moletom: 199.9 };

  // Estampas que entram como "novidade" e as que estão com desconto (provisório)
  const NOVAS = ["luffy-g5", "makima", "asuka", "anya"];
  const PROMO = { kaneki: 109.9, "sailor-moon": 109.9 }; // id -> preço "de"

  const TEXTO_TECIDO = [ // TEXTO PROVISÓRIO
    "Malha 100% algodão",
    "Estampa em DTF nas costas, logo Bellz no peito",
    "Modelagem regular, unissex",
  ];
  const TEXTO_CUIDADOS = [ // TEXTO PROVISÓRIO
    "Lavar do avesso, em água fria",
    "Não usar alvejante",
    "Não passar ferro sobre a estampa",
  ];

  const camisetas = window.CATALOGO.map((e) => ({
    id: e.id,
    nome: `Camiseta ${e.nome}`,
    nomeCurto: e.nome,
    categoria: "camisetas",
    universo: e.universo,
    tipo: "tee",
    estampa: e.id,
    preco: PRECO.camiseta,
    precoDe: PROMO[e.id] || null,
    cores: Object.keys(CORES),
    corPadrao: e.cor,
    tamanhos: TAMANHOS_CAMISETA,
    novo: NOVAS.includes(e.id),
    descricao: `Arte exclusiva Bellz de ${e.nome} (${e.universo}) estampada nas costas, com o logo Bellz no peito. Feita pra quem veste o que ama.`,
    detalhes: TEXTO_TECIDO,
    cuidados: TEXTO_CUIDADOS,
  }));

  const extras = [
    {
      id: "camiseta-logo",
      nome: "Camiseta Logo Bellz",
      nomeCurto: "Logo Bellz",
      categoria: "camisetas",
      universo: "Bellz",
      tipo: "tee-logo",
      preco: PRECO.camisetaLogo,
      precoDe: null,
      cores: Object.keys(CORES),
      corPadrao: "preto",
      tamanhos: TAMANHOS_CAMISETA,
      novo: false,
      descricao: "O básico da Bellz: logo grande nas costas em laranja, logo pequeno no peito. Combina com tudo.",
      detalhes: TEXTO_TECIDO,
      cuidados: TEXTO_CUIDADOS,
    },
    {
      id: "bone-aba-reta",
      nome: "Boné Bellz Aba Reta",
      nomeCurto: "Boné Aba Reta",
      categoria: "bones",
      universo: "Bellz",
      tipo: "bone",
      preco: PRECO.bone,
      precoDe: null,
      cores: window.BONES.map((b) => b.id),
      corPadrao: "preto",
      tamanhos: ["Único"],
      novo: true,
      descricao: "Snapback com o logo Bellz bordado em alto-relevo na frente. Aba reta, regulagem atrás e 15 cores pra combinar com cada estampa.",
      detalhes: ["Logo bordado em alto-relevo", "Aba reta", "Fecho snapback regulável"], // PROVISÓRIO
      cuidados: ["Limpar com pano úmido", "Não lavar na máquina", "Secar à sombra"], // PROVISÓRIO
    },
    {
      id: "moletom-logo",
      nome: "Moletom Canguru Logo",
      nomeCurto: "Moletom Logo",
      categoria: "moletons",
      universo: "Bellz",
      tipo: "foto",
      foto: "compartilhado/img/fotos/moletom.webp",
      preco: PRECO.moletom,
      precoDe: null,
      cores: ["preto"],
      corPadrao: "preto",
      tamanhos: ["P", "M", "G", "GG"],
      novo: false,
      descricao: "Moletom canguru com capuz e logo Bellz laranja no peito. Pro rolê de fim de tarde que vira noite.",
      detalhes: ["Moletom flanelado", "Capuz com cordão", "Bolso canguru"], // PROVISÓRIO
      cuidados: TEXTO_CUIDADOS,
    },
  ];

  const PRODUTOS = [...camisetas, ...extras];

  // Cores disponíveis por tipo de produto: { id: { nome, hex } }
  const BONES_POR_ID = Object.fromEntries(window.BONES.map((b) => [b.id, { nome: b.nome, hex: b.hex }]));
  function corDe(produto, corId) {
    if (produto.tipo === "bone") return BONES_POR_ID[corId];
    return CORES[corId] || { nome: "Preto", hex: "#141416" };
  }

  window.BELLZ_LOJA = {
    PRODUTOS,
    CATEGORIAS: [
      { id: "camisetas", nome: "Camisetas" },
      { id: "bones", nome: "Bonés" },
      { id: "moletons", nome: "Moletons" },
    ],
    // Frete: simulação só para o design (PROVISÓRIO)
    FRETE_GRATIS_ACIMA: 299,
    CUPONS: { BELLZ10: 0.1 }, // cupom de demonstração
    // Data do Drop 02 usada na contagem do banner (PROVISÓRIO: o time define a data real)
    DROP02_EM: "2027-01-15T20:00:00-03:00",
    porId: (id) => PRODUTOS.find((p) => p.id === id),
    corDe,
  };
})();
