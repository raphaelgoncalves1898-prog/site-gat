# Site GAT — Gonçalves Advocacia Tributária

Site estático publicado no Netlify em https://gat.adv.br.

## Estrutura

- `index.html`: home. Os links de publicações são escritos à mão, por assunto; ao publicar artigo novo, incluir ali se couber.
- `gat.css`: identidade visual comum a todas as páginas geradas. As faixas azuis (`.capa`, `.dagua`) levam as letras do logo como marca d'água.
- `gat-cenas.js`: cenas 3D em WebGL2 (fileira de livros na home, livro pequeno na lateral dos artigos). Sem WebGL2, a home mostra `livros.webp`.
- `articles/*.md` — artigos em markdown com frontmatter (`title`, `excerpt`, `tag`, `date`, opcionais `cover`, `faq`, `resumo`, `chamada`, `whatsapp`, `related` e `fontes`).
- `services/*.md` — páginas de serviço (frontmatter: `title`, `seo_title`, `description`, `tag`, `lead`, `whatsapp`, `related`, `faq`). O número no início do arquivo define a ordem e não entra no endereço; saem em `/servicos/<slug>.html` e são linkadas nos cartões de Áreas da home.
- `institucional/*.md`: páginas do escritório (saem em `/escritorio/`). Tom institucional, em nome do escritório. Não citar outras pessoas nem inventar equipe, setores, números ou casos.
- `paginas/contadores.md`: página `/contadores/`, que lista sozinha os artigos com tag "Contadores". Tom de parceria; sem comissão por indicação.
- `gat-news.js`: inscrição no informativo semanal (Formspree, assunto "Inscrição no informativo semanal").
- `build.js` — gera `/artigos/*.html` (páginas), `/artigos/index.html` (listagem), `articles/index.json` (a home lê para listar), `sitemap.xml` e `robots.txt`. Roda no deploy do Netlify (`npm install && npm run build`).
- `servicos/`, `artigos/`, `articles/index.json`, `sitemap.xml`, `robots.txt` são **artefatos de build** — gitignorados, nunca commitá-los.

## Regras de design

- *Pro bono* sempre em itálico (`latim()` no `build.js` cuida das páginas geradas).
- Área penal: só crimes tributários e econômicos, sem defesa criminal em geral.
- `cena: teatro` liga o Teatro Amazonas em 3D, nas cores reais do prédio (exceção à paleta azul, só nessa página); sem WebGL2 aparece `teatro.webp`.

- Cores e fontes fixas, não mudar: azul `#252942`, `#191c30`, `#4a5285`; fundos `#ffffff`, `#f3f4f7`, `#d9dde7`; EB Garamond no texto e nos títulos, Public Sans em botões, menus e rótulos. Cantos retos.
- O HTML comum das páginas geradas vive na função `shell` do `build.js`; `index.html`, `404.html` e `privacidade.html` repetem o mesmo cabeçalho.

## Padrão dos artigos novos

- O leitor chega com um problema real, vindo do ChatGPT, do Claude ou do Google. Ordem: `resumo` com a resposta direta em duas ou três frases, botão "Falar com o advogado", o básico (o que é, o que acontece com a empresa, o que pode ser feito, inclusive a ação cabível) e o botão de novo. Cerca de 400 palavras.
- Títulos técnicos e sóbrios. Sem travessão no texto. Não ensinar o passo a passo nem dizer que o leitor resolve sozinho. Não fixar prazo de edital da PGFN. Fontes conferidas no campo `fontes`.

## Regras de conteúdo — LEIA ANTES DE ESCREVER QUALQUER TEXTO

Todo texto do site (páginas, artigos, meta descriptions, CTAs) segue `docs/guia-conteudo-gat.md`. Resumo do que é inegociável (Provimento 205/2021 da OAB):

- ❌ Nunca prometer resultado de causa ou percentual de êxito.
- ❌ Nunca usar urgência/escassez artificial ("vagas limitadas", contadores).
- ❌ Nunca usar linguagem mercantilista ou comparativa ("os melhores do Amazonas").
- ❌ Nunca dizer que o escritório é "pequeno" — o diferencial é continuidade da equipe, não porte.
- ✅ Regra 80/20: o texto fala da dor do cliente, não da empresa.
- ✅ Todo artigo termina com CTA leve e o disclaimer da OAB (o template do `build.js` já o inclui — não duplicar no corpo).
- ✅ Escrever para uma das 3 personas do guia (diretor de indústria da ZFM, empresário autuado, pessoa física de alta renda).

## Comandos

- `npm install && npm run build` — gera tudo. Sempre rodar e conferir antes de commitar mudanças no `build.js` ou em artigos.
