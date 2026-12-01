/*
 * Catálogo Bellz — Drop 01
 * ------------------------------------------------------------------
 * Para adicionar uma estampa:
 *   1. Exporte o PNG transparente da pasta "Estampas Finais" e converta
 *      para WebP (altura ~1100px) em compartilhado/img/estampas/<id>.webp
 *   2. Adicione um objeto abaixo com o mesmo id.
 *
 * `cor` é a cor de camiseta que aparece primeiro no card
 * (uma das chaves de CORES_CAMISETA).
 */

window.CORES_CAMISETA = {
  preto:    { nome: "Preto",    hex: "#141416" },
  grafite:  { nome: "Grafite",  hex: "#3b3d42" },
  roxo:     { nome: "Roxo",     hex: "#4a2373" },
  vinho:    { nome: "Vinho",    hex: "#5e1a22" },
  petroleo: { nome: "Petróleo", hex: "#123f45" },
};

window.CATALOGO = [
  { id: "goku",        nome: "Goku Instinto Superior", universo: "Dragon Ball",   cor: "preto" },
  { id: "luffy-g5",    nome: "Luffy Gear 5",           universo: "One Piece",     cor: "roxo" },
  { id: "rengoku",     nome: "Rengoku",                universo: "Demon Slayer",  cor: "preto" },
  { id: "makima",      nome: "Makima",                 universo: "Chainsaw Man",  cor: "preto" },
  { id: "asuka",       nome: "Asuka Langley",          universo: "Evangelion",    cor: "grafite" },
  { id: "nezuko",      nome: "Nezuko",                 universo: "Demon Slayer",  cor: "preto" },
  { id: "vegeta",      nome: "Vegeta Blue",            universo: "Dragon Ball",   cor: "preto" },
  { id: "himiko",      nome: "Himiko Toga",            universo: "Boku no Hero",  cor: "preto" },
  { id: "kaneki",      nome: "Kaneki",                 universo: "Tokyo Ghoul",   cor: "preto" },
  { id: "sailor-moon", nome: "Sailor Moon",            universo: "Sailor Moon",   cor: "roxo" },
  { id: "zoro",        nome: "Zoro",                   universo: "One Piece",     cor: "preto" },
  { id: "power",       nome: "Power",                  universo: "Chainsaw Man",  cor: "grafite" },
  { id: "akaza",       nome: "Akaza",                  universo: "Demon Slayer",  cor: "preto" },
  { id: "katsuki",     nome: "Katsuki Bakugo",         universo: "Boku no Hero",  cor: "grafite" },
  { id: "anya",        nome: "Anya & Bond",            universo: "Spy x Family",  cor: "petroleo" },
  { id: "kaguya",      nome: "Kaguya Shinomiya",       universo: "Kaguya-sama",   cor: "preto" },
];

window.BONES = [
  { id: "preto",         nome: "Preto",         hex: "#151515" },
  { id: "laranja",       nome: "Laranja",       hex: "#ef5a12" },
  { id: "roxo",          nome: "Roxo",          hex: "#6c2bb0" },
  { id: "branco",        nome: "Branco",        hex: "#eeeeea" },
  { id: "cinza",         nome: "Cinza",         hex: "#4a4c4e" },
  { id: "vermelho",      nome: "Vermelho",      hex: "#c8201f" },
  { id: "bordo",         nome: "Bordô",         hex: "#7d1a24" },
  { id: "laranja-claro", nome: "Laranja claro", hex: "#f39a2e" },
  { id: "amarelo",       nome: "Amarelo",       hex: "#e9b616" },
  { id: "verde",         nome: "Verde",         hex: "#0f7a6b" },
  { id: "verde-claro",   nome: "Verde claro",   hex: "#8fd18a" },
  { id: "azul",          nome: "Azul",          hex: "#1b4fb0" },
  { id: "azul-claro",    nome: "Azul claro",    hex: "#9fcbe8" },
  { id: "rosa",          nome: "Rosa",          hex: "#e0337a" },
  { id: "rosa-claro",    nome: "Rosa claro",    hex: "#f4b6c6" },
];
