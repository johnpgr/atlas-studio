# Atlas Studio

Editor de mapas em React 19 com um menu flutuante para buscar ferramentas, consultar dados e ajustar a camada selecionada. O mapa fictício da Baía de Alder usa geometria vetorial incluída no projeto e funciona sem serviços de mapas externos.

[Abrir o editor publicado](https://johnpgr.github.io/atlas-studio/) · [Documento de design](https://johnpgr.github.io/atlas-studio/design.html) · [Especificação original em português (PDF)](public/especificacao-da-paleta-pt-BR.pdf)

O código-fonte fica na branch `main`. O GitHub Pages publica a raiz da branch `deploy`, que contém os arquivos gerados em `dist/`.

## Executar o projeto

Use Node 22.12 ou superior e pnpm 11. Na pasta do projeto, execute:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abra o endereço local indicado pelo Vite. O documento de design está em `/design.html`. Para ler o arquivo diretamente, abra `public/design.html`.

## Gerar e conferir a versão de produção

```sh
pnpm build
pnpm preview
```

O comando de compilação verifica os tipos do código TypeScript e grava o site estático em `dist/`.

## Experimentar o menu

Clique em **Buscar ferramentas** ou pressione **Ctrl+K** (no Mac, **⌘K**). Na camada **Estações**, busque “estações” ou “estacoes”. Altere a opacidade e confira a prévia no mapa. **Aplicar** salva o valor neste navegador. **Cancelar** restaura o valor anterior.

Desative a visibilidade para conferir a contagem. Execute **Enquadrar camada** pelo menu ou pela barra do mapa. Clique em uma estação para ver as linhas que passam por ela.

## Organização do código

- `vite.config.js` ativa o React Compiler nativo com Oxc por meio de `react({ compiler: true })`. A versão experimental em Rust está fixada em uma versão compatível com o plugin do Vite.
- `src/components/ui/` contém Button, Input e Switch do shadcn/ui. As funções auxiliares estão em `src/lib/utils.ts`.
- `src/EverythingPalette.tsx` renderiza o menu, os filtros e os controles de cada tipo de resultado.
- `src/palette.ts` define os itens disponíveis e a busca com termos equivalentes em português.
- `src/App.tsx` gerencia a camada, o enquadramento e as preferências salvas no navegador.
- `src/MapCanvas.tsx` desenha o mapa. `src/map-data.ts` define a geometria, os nomes e os limites das camadas.
