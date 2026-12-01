# Codex skin

Fork do opencode com a casca do Codex por cima: o app inteiro continua sendo o
opencode (mesmos componentes, mesmos fluxos, mesmo servidor), mas a pele — paleta,
tipografia, marca e medidas do shell — vem extraida do app Codex da Microsoft Store.

Nada aqui e uma maquete: os arquivos sao os originais do pacote do Codex,
copiados para dentro do app.

## O que foi extraido

| Peça | Origem no pacote do Codex | Onde entrou |
| --- | --- | --- |
| OpenAI Sans (400/500/600) | `app/webview/assets/*.woff2` | `packages/app/src/assets/codex/` |
| Marca (traço 48x48) | `app/webview/assets` (SVG da marca) | `packages/app/src/assets/codex/codex-mark.svg` |
| Paleta | tokens medidos no renderer | `packages/app/src/codex/codex.css` + `packages/ui/src/theme/themes/codex.json` |
| Medidas | screenshot 1919x1033 | título 36px, composer 736px / raio 26, borda `#3a3a3a` |
| Título do estado vazio | localizacao pt-BR do Codex (chave 509) | `packages/app/src/codex/codex.css` |

Cores usadas: chrome `#1c1c1c`, fundo `#181818`, barra do composer `#282828`,
corpo `#363636`, borda `#3a3a3a`, texto `#ececec` / `#a3a3a3` / `#6f6f6f`,
laranja `#e25507`, azul de foco `#63a8f8`.

## O que a skin muda

- Tokens `--v2-*` do design system: fundos, texto, ícones, bordas, estados.
- OpenAI Sans como fonte de interface.
- Tela de nova sessão: marca de 48px no lugar do wordmark, título de 29px
  (`-1.05px` de letter-spacing) e composer de 736px com raio 26.
- Barras de rolagem e seleção de texto nos tons do Codex.

Tema `codex` também entra no seletor de temas (Settings › Aparência), gerado a
partir da mesma paleta para quem quiser só o tema, sem a casca.

## Rodar

Na raiz do projeto (fora deste repositório) existe um `start.bat` que faz tudo:
libera as portas, sobe o backend na 4096, o app na 4444, imprime a senha e abre o
navegador.

```bash
bun install
bun dev serve --port 4096        # backend, na raiz
cd packages/app && bun dev -- --port 4444   # app, aponta para 4096
```

Abra `http://localhost:4444` e conecte em `http://127.0.0.1:4096` com a senha
`codex` (o `start.bat` fixa a senha em `OPENCODE_SERVER_PASSWORD`; sem ele o
backend sorteia uma e imprime no boot).

## O que continua sendo opencode

Sessões, streaming, ferramentas, diffs, terminal, arquivos, providers, plugins e
configuração são os do opencode, sem alteração. A skin é só apresentação: dois
arquivos de estilo e um tema. Se você desativar `packages/app/src/codex/codex.css`,
o app volta ao visual original sem perder nada.

## Licença

O opencode é MIT. A marca, a fonte e as cores do Codex são da OpenAI; este fork
reaproveita os arquivos do app instalado para uso pessoal, não para distribuição.