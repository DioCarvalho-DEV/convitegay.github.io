# 🐾 bongo do amor

Um site-presente inspirado no [bongo.cat](https://bongo.cat): uma gatinha de capuz (com caveirinha rosa, na vibe da Kuromi) toca bongôs, faz música e guarda um convite pra alguém especial — no caso, um encontro com data, hora e local. O visual é de caderno/fanzine: papel, rabiscos e letra de mão.

Tudo funciona **no computador e no celular**, sem instalar nada e sem precisar de servidor.

---

## ▶️ Como abrir

Dê dois cliques em `index.html` (abre no navegador). Pronto.

> Dica: no celular, publique (veja abaixo) e abra pelo link — a experiência fica melhor.

---

## ✏️ Como personalizar (2 minutos)

Abra o arquivo **`assets/config.js`** em qualquer editor de texto. Tudo que é pessoal está lá:

| Campo | O que faz |
|---|---|
| `nome` | O nome dela. Aparece na cartinha e no rodapé. |
| `apelido` | Como você a chama. Pode usar `{apelido}` nos textos. |
| `seuNome` | Sua assinatura no fim da cartinha. |
| `recado` | O recadinho do convite. **Cada linha do array é um parágrafo.** |
| `convite.data` | Data que aparece no ticket, ex.: `"12/12"`. |
| `convite.mes` | Mês por extenso, ex.: `"dezembro"`. |
| `convite.hora` | Horário, ex.: `"19h00"`. |
| `convite.local` | Onde vai ser, ex.: `"em frente ao asilo"`. |
| `convite.nota` | A frase curta do ticket, tipo um recadinho. |
| `assinatura` | A linha final, em letra de mão. |
| `segredo` | Mensagem escondida (veja "segredos" abaixo). |
| `foto` | Caminho de uma foto opcional, ex.: `"assets/nos.jpg"`. |
| `fotoLegenda` | Legenda da foto. |
| `marcos` | Piadas que aparecem a cada X batidas. |
| `titulo` | Título da aba do navegador. |
| `marca` | Nome que aparece no topo da tela. |

Nos textos você pode usar `{nome}`, `{apelido}` e `{seuNome}` — eles são trocados automaticamente.

### Foto (opcional)

1. Coloque a imagem dentro da pasta `assets/` (ex.: `assets/nos.jpg`).
2. No `config.js`, escreva `foto: "assets/nos.jpg"`.
3. Pronto: ela aparece como um polaroide na cartinha.

Use uma imagem leve (até ~1 MB) e de preferência quadrada ou 4:3.

---

## 🎮 O que dá pra fazer

- **Toque nos bongôs** (ou nas teclas `A` e `L`, ou nas setas) — cada batida toca uma nota.
- **Toque em qualquer lugar da cena**: metade esquerda = bongô esquerdo, metade direita = bongô direito.
- **🎶** — o gatinho toca uma musiquinha sozinho.
- **🔊** — liga/desliga o som.
- **💌 convite** — abre a cartinha-convite, com o ticket da data, hora e local. Ela se escreve sozinha; toque no texto pra ver tudo de uma vez.
- **aceitar o convite** — confete, o ticket ganha um selo “aceito!” e o botão muda para “convite aceito”. O estado fica salvo no navegador.
- Depois de **25 batidas**, o botão do recado começa a brilhar.

### Segredos 🤫

- Digite **o nome dela** no teclado (só as letras, sem acento) em qualquer momento.
- Ou toque **7 vezes** no coraçãozinho do rodapé.

---

## 🌐 Como publicar (grátis)

Escolha uma opção:

**Netlify Drop** (mais fácil)
1. Acesse https://app.netlify.com/drop
2. Arraste a pasta inteira do projeto para a página.
3. Receba um link e mande pra ela. 🎁

**GitHub Pages**
1. Crie um repositório e suba os arquivos.
2. Settings → Pages → Deploy from branch → `main` / root.
3. O link fica `https://seu-usuario.github.io/repositorio/`.

**Vercel**
1. https://vercel.com/new → importe o repositório (ou arraste a pasta no dashboard).

> O site é 100% estático: não precisa de build, banco de dados ou backend.

---

## 📱 Detalhes técnicos (se quiser mexer)

```
index.html          estrutura + o gatinho em SVG
assets/style.css    visual, animações e responsividade
assets/config.js    todos os textos personalizáveis
assets/app.js       áudio, batidas, cartinha e segredos
```

- **Som**: gerado na hora com Web Audio API (nenhum arquivo de áudio, nenhum direito autoral envolvido). O navegador só libera o áudio depois do primeiro toque — normal.
- **Gatinha**: desenhada em SVG (capuz, caveirinha e patinhas), animada com CSS e Web Animations. Sem imagens externas.
- **Fontes**: Kalam, Nunito e Caveat via Google Fonts. Sem internet, o site usa fontes do sistema e continua funcionando.
- **Acessibilidade**: funciona com teclado, respeita `prefers-reduced-motion` e tem rótulos de acessibilidade.
- **Sem coleta de dados**: nada é enviado pra lugar nenhum. Só o estado de "convite aceito" e do mudo ficam no `localStorage` do navegador.

Feito com carinho. Se o gatinho desafinar, é charme. 💛
