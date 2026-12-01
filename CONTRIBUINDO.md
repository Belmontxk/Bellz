# Como trabalhar juntos no site da Bellz

Guia para todo mundo do time que vai mexer no código, mesmo quem nunca usou Git.

---

## 1. Antes de começar

- Tenha uma conta no **GitHub** e peça ao dono do repositório para te adicionar em **Settings → Collaborators**. Aceite o convite que chega por e-mail.
- Leia o [README](README.md) para entender as três pastas: **`landing/`**, **`loja/`** e **`compartilhado/`**.

---

## 2. Três jeitos de editar

### a) Pelo navegador (mais fácil, bom para textos e preços)
1. Abra o arquivo no GitHub (por exemplo, `loja/js/produtos.js`).
2. Clique no ícone de **lápis** (Edit).
3. Faça a mudança.
4. Em **Commit changes**, escreva o que mudou (ex.: "Atualiza preço das camisetas") e confirme.

Para editar vários arquivos de uma vez, aperte a tecla **`.`** na página do repositório. Abre um editor completo no navegador.

### b) No computador
```bash
# só na primeira vez
git clone https://github.com/Belmontxk/Bellz.git
cd Bellz

# toda vez que for começar a trabalhar
git pull                         # baixa o que os outros mudaram

# … edite os arquivos e teste (seção 4) …

git add .
git commit -m "Descreve o que você mudou"
git push                         # envia para o GitHub
```

### c) Com o Claude Code
Abra uma sessão apontando para este repositório e peça a mudança. Peça também para ele ler o README da pasta antes.

---

## 3. Regras do time

1. **Sempre `git pull` antes de começar.** Evita sobrescrever o trabalho de outra pessoa.
2. **Cada um na sua pasta, quando der.** Quem cuida da landing mexe em `landing/`, quem cuida da loja mexe em `loja/`.
3. **`compartilhado/` afeta os dois sites.** Avise o time antes de mudar cores, fontes, o `catalogo.js` ou o `tee.js`, e confira as duas partes depois.
4. **Commits pequenos e com mensagem clara**, em português: "Adiciona estampa do Gojo", "Corrige preço do boné". Evite "ajustes" ou "mudanças".
5. **Imagens sempre em WebP e otimizadas** (ver [compartilhado/README.md](compartilhado/README.md#adicionar-uma-estampa)). Nunca suba os PNGs originais de vários MB.
6. **Nada de senhas, chaves de API ou dados de clientes no repositório.** Ele é público.
7. **Mudança grande** (página nova, mudar o layout, integrar pagamento)? Crie uma branch e abra um Pull Request para alguém revisar:
   ```bash
   git checkout -b nome-da-mudanca
   # … commits …
   git push -u origin nome-da-mudanca
   ```
   Depois, no GitHub, clique em **Compare & pull request**.

---

## 4. Checklist antes de enviar

Rode o site no computador (`python3 -m http.server 8000`) e confira:

- [ ] A página que você mexeu abre sem erro. Aperte **F12 → Console**: não deve aparecer nada em vermelho.
- [ ] Funciona no celular. No navegador, F12 → ícone de celular (modo responsivo), largura ~390 px, e não pode sobrar rolagem para os lados.
- [ ] Se mexeu em `compartilhado/`: abriu **`/landing/`** e **`/loja/`** e as duas estão certas?
- [ ] Se mexeu na loja: fez uma compra de teste do início ao fim (produto → sacola → checkout → pedido)?
- [ ] Imagens novas estão em WebP e com `alt` descrevendo a foto?

---

## 5. Convenções de código

- **Idioma:** nomes de classes, variáveis e comentários em **português** (`.vitrine`, `sacola`, `precoDe`).
- **CSS:** classes no padrão `bloco__elemento--variacao` (ex.: `.p-card__nome`, `.btn--primario`). Cores e fontes **sempre por variável** (`var(--marca)`), nunca o código da cor direto.
- **JS:** sem bibliotecas e sem build. Cada página tem seu arquivo em `loja/js/`.
- **Textos provisórios** ficam marcados com `PROVISÓRIO` ou `TODO` para serem achados com uma busca.
- **Acessibilidade:** todo botão precisa de texto ou `aria-label`, toda imagem precisa de `alt` (vazio `alt=""` só se for decorativa), e o conteúdo não pode depender só da animação para aparecer.

---

## 6. Deu problema?

| Problema | Provável causa |
|---|---|
| Imagem não aparece | Caminho errado. As páginas ficam em `landing/` ou `loja/`, então para chegar em `compartilhado/` o caminho começa com `../` |
| Página sem estilo | O `<link>` do `base.css` precisa vir **antes** do CSS da pasta |
| Erro "BELLZ_LOJA is not defined" | Ordem dos `<script>` trocada (ver [loja/README.md](loja/README.md#ordem-dos-scripts-em-toda-página)) |
| A sacola não esvazia nos testes | Ela fica salva no navegador. F12 → Application → Local Storage → apague as chaves `bellz:*` |
| `git push` recusado | Alguém enviou antes de você. Rode `git pull`, resolva o conflito se aparecer, e envie de novo |
