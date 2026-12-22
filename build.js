/*
 * GAT — gerador de artigos
 * Lê os arquivos .md criados pelo painel (pasta /articles),
 * gera uma página HTML para cada um (pasta /artigos) e um
 * índice (articles/index.json) que a home usa para listar.
 * Também gera sitemap.xml e robots.txt para o Google encontrar
 * todas as páginas automaticamente.
 * Roda automaticamente no Netlify a cada publicação.
 */
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');

const SRC = path.join(__dirname, 'articles');   // markdown de origem
const OUT = path.join(__dirname, 'artigos');     // páginas HTML publicadas
const SITE_URL = 'https://gat.adv.br';           // domínio publicado

if (!fs.existsSync(SRC)) { fs.mkdirSync(SRC, { recursive: true }); }
if (!fs.existsSync(OUT)) { fs.mkdirSync(OUT, { recursive: true }); }

const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// envolve tabelas do markdown num container com scroll horizontal (mobile)
const wrapTables = html => String(html || '').replace(/<table>[\s\S]*?<\/table>/g, m => `<div class="art-table-wrap">${m}</div>`);
// Google Analytics com aviso de cookies (ver /gat-analytics.js) — no <head> de todas as páginas geradas
const GA_SNIPPET = '<script src="/gat-analytics.js"></script>';
const fmtDate = d => { try { return new Date(d).toLocaleDateString('pt-BR', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }); } catch { return ''; } };

/* ============================================================
   Partes comuns (identidade em /gat.css, cenas 3D em /gat-cenas.js)
   ============================================================ */
const WA_NUMBER = '5592981267195';
const waLink = msg => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
const NOME = 'GAT, Gonçalves Advocacia Tributária';
const AUTOR = {
  '@type': 'Person', name: 'Raphael da Silva Gonçalves', jobTitle: 'Advogado',
  identifier: 'OAB/AM 18.561', url: `${SITE_URL}/`,
};
// expressão latina sempre em itálico
const latim = h => String(h || '').replace(/pro bono/gi, m => `<i lang="la">${m}</i>`);
// "<" escapado para que nenhum texto feche a tag <script>
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>\n`;
const faqLd = faq => (Array.isArray(faq) && faq.length) ? ld({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
}) : '';

// inscrição no informativo, acima do rodapé (a home repete este trecho)
const NEWS = `<section class="faixa" aria-label="Informativo"><div class="wrap">
<div><h2>Informativo semanal</h2><p>Mudanças na lei, decisões dos tribunais e artigos do escritório, por e-mail.</p></div>
<form class="news"><input type="hidden" name="_subject" value="Inscrição no informativo semanal"/><input type="hidden" name="origem" value="informativo semanal"/><input type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" class="gotcha"/>
<label for="news-email">E-mail</label><div class="linha"><input id="news-email" name="email" type="email" required autocomplete="email"/><button type="submit" class="bt">Assinar</button></div>
<p class="nota">O e-mail será usado apenas para o envio do informativo. O cancelamento pode ser pedido a qualquer momento. <a href="/privacidade.html">Privacidade</a></p><p role="status"></p></form>
</div></section>`;

function shell({ title, description, url, type = 'website', image, head = '', main, scripts = '', noindex }) {
  const img = image || `${SITE_URL}/gat-horizontal.png`;
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>${esc(title)}</title>
${description ? `<meta name="description" content="${esc(description)}"/>\n` : ''}<meta name="robots" content="${noindex ? 'noindex' : 'index, follow, max-image-preview:large'}"/>
<meta name="theme-color" content="#252942"/>
${GA_SNIPPET}
${url ? `<link rel="canonical" href="${url}"/>
<meta property="og:type" content="${type}"/>
<meta property="og:site_name" content="${NOME}"/>
<meta property="og:locale" content="pt_BR"/>
<meta property="og:url" content="${url}"/>
<meta property="og:title" content="${esc(title)}"/>
<meta property="og:description" content="${esc(description)}"/>
<meta property="og:image" content="${esc(img)}"/>
<meta name="twitter:card" content="summary_large_image"/>
` : ''}<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png"/>
<link rel="apple-touch-icon" href="/favicon.png"/>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Public+Sans:wght@400;500;600&display=swap" rel="stylesheet"/>
<link rel="stylesheet" href="/gat.css"/>
${head}</head>
<body>
<header class="topo"><div class="wrap">
<a class="marca" href="/" aria-label="${NOME}"><span class="q"><span>GA<small>T</small></span></span><span class="n"><b>GONÇALVES</b><i>Advocacia Tributária</i></span></a>
<nav aria-label="Principal"><a href="/escritorio/">Escritório</a><a href="/#atuacao">Atuação</a><a href="/contadores/">Contadores</a><a href="/artigos/">Publicações</a><a href="/#contato">Contato</a></nav>
</div></header>
<main>
${main}
</main>
${NEWS}
<footer class="pe"><div class="wrap">
<span>© ${new Date().getFullYear()} ${NOME}</span>
<span>Conteúdo informativo, nos termos do Provimento nº 205/2021 da OAB. Não constitui consulta sobre caso concreto nem promessa de resultado.</span>
<nav aria-label="Rodapé"><a href="/escritorio/">Escritório</a><a href="/escritorio/sustentabilidade.html">Sustentabilidade</a><a href="/escritorio/pro-bono.html"><i lang="la">Pro bono</i></a><a href="/privacidade.html">Privacidade</a><a href="#" data-cookie-prefs>Cookies</a></nav>
</div></footer>
<script src="/gat-news.js" defer></script>
${scripts}</body>
</html>
`;
}

const h1 = t => `<h1${t.length > 62 ? ' class="longo"' : ''}>${esc(t)}</h1>`;
const lateral = data => `<aside class="lado">
<p><b>Raphael da Silva Gonçalves</b></p>
<p>Advogado, OAB/AM 18.561</p>
${data ? `<p class="data">${esc(data)}</p>\n` : ''}<canvas id="cena-livro" aria-hidden="true"></canvas>
</aside>`;
const links = l => l.map(a => `<a class="lk" href="/artigos/${a.slug}.html">${esc(a.title)}</a>`).join('\n');
const CENAS = '<script src="/gat-cenas.js" defer></script>\n';

/* ============================================================
   Página de artigo
   Campos novos do frontmatter (todos opcionais):
   resumo   resposta direta, no topo, com o botão logo abaixo
   chamada  pergunta do bloco azul do fim
   whatsapp mensagem que o botão já leva escrita
   related  endereços (slugs) de "Leia também"
   fontes   lista de { texto, url }
   ============================================================ */
function page({ data, slug, bodyHtml, related }) {
  const url = `${SITE_URL}/artigos/${slug}.html`;
  const title = data.title || 'Artigo';
  const date = fmtDate(data.date);
  const iso = data.date ? new Date(data.date).toISOString() : undefined;
  const wa = waLink(data.whatsapp || `Li no site o artigo "${title}" e gostaria de tratar do assunto.`);
  const botao = c => `<a class="bt${c || ''}" href="${wa}" target="_blank" rel="noopener noreferrer">Falar com o advogado</a>`;
  const description = data.excerpt || bodyHtml.replace(/<[^>]+>/g, '').slice(0, 155);
  const fontes = Array.isArray(data.fontes) ? data.fontes : [];
  return shell({
    title: `${title} | GAT`, description, url, type: 'article', image: data.cover,
    head: ld({
      '@context': 'https://schema.org', '@type': 'Article', headline: title, description,
      image: data.cover || undefined, datePublished: iso, dateModified: iso, inLanguage: 'pt-BR',
      author: AUTOR,
      publisher: { '@type': 'LegalService', name: NOME, url: SITE_URL, logo: { '@type': 'ImageObject', url: `${SITE_URL}/gat-classico.png` } },
      mainEntityOfPage: url,
    }) + faqLd(data.faq),
    main: `<div class="capa"><div class="wrap">
<p class="cat">${esc(data.tag || 'Geral')}</p>
${h1(title)}
<p class="assina">Raphael da Silva Gonçalves, OAB/AM 18.561</p>
${data.resumo ? '' : botao(' claro')}
</div></div>
<div class="wrap corpo">
${lateral(date)}
<article class="texto" id="texto">
${data.resumo ? `<div class="resumo"><h2>Em resumo</h2><p>${esc(data.resumo)}</p>${botao()}</div>` : ''}
<div class="md">${data.cover ? `<img src="${esc(data.cover)}" alt="${esc(title)}" loading="lazy"/>` : ''}${bodyHtml}</div>
<div class="azul"><p>${esc(data.chamada || 'A sua situação envolve este assunto?')}</p>${botao(' claro')}</div>
${related.length ? `<h2 class="sub">Leia também</h2>\n${links(related)}` : ''}
${fontes.length ? `<h2 class="sub">Fontes</h2>\n<ul class="fontes">${fontes.map(f => `<li>${f.url ? `<a href="${esc(f.url)}">${esc(f.texto)}</a>` : `<span>${esc(f.texto)}</span>`}</li>`).join('\n')}</ul>` : ''}
</article>
</div>`,
    scripts: CENAS,
  });
}

const arts = fs.readdirSync(SRC).filter(f => f.endsWith('.md')).map(file => {
  const { data, content } = matter(fs.readFileSync(path.join(SRC, file), 'utf8'));
  return { slug: file.replace(/\.md$/, ''), data, content };
});
// mais recentes primeiro
arts.sort((a, b) => new Date(b.data.date || 0) - new Date(a.data.date || 0) || a.slug.localeCompare(b.slug));
const index = arts.map(({ slug, data }) => ({ slug, title: data.title || '', excerpt: data.excerpt || '', tag: data.tag || 'Geral', date: data.date || '' }));
const bySlug = Object.fromEntries(index.map(a => [a.slug, a]));
const pick = l => (l || []).map(s => { if (!bySlug[s]) console.warn('Artigo relacionado não encontrado:', s); return bySlug[s]; }).filter(Boolean);

for (const a of arts) {
  fs.writeFileSync(path.join(OUT, a.slug + '.html'), page({
    data: a.data, slug: a.slug, related: pick(a.data.related), bodyHtml: wrapTables(marked.parse(a.content || '')),
  }));
}
fs.writeFileSync(path.join(SRC, 'index.json'), JSON.stringify(index, null, 2));

/* ============================================================
   Listagem /artigos/
   ============================================================ */
fs.writeFileSync(path.join(OUT, 'index.html'), shell({
  title: 'Publicações sobre direito tributário | GAT',
  description: 'Artigos sobre dívida ativa, execução fiscal, Cadin, certidões, autuações, incentivos fiscais e Zona Franca de Manaus, por Raphael da Silva Gonçalves (OAB/AM 18.561).',
  url: `${SITE_URL}/artigos/`,
  main: `<div class="capa"><div class="wrap"><h1>Publicações</h1><p class="lead">Dívida ativa, execução fiscal, certidões, autuações, incentivos e tributação da empresa.</p></div></div>
<div class="wrap lista">
${index.map(a => `<a class="item" href="/artigos/${a.slug}.html"><span class="m"><span>${esc(a.tag)}</span><span>${esc(fmtDate(a.date))}</span></span><span class="t"><h2>${esc(a.title)}</h2><p>${esc(a.excerpt)}</p></span></a>`).join('\n')}
</div>`,
}));

/* ============================================================
   Páginas de serviço /servicos/*.html
   Lê /services/*.md (o número no início do nome define a ordem
   e não entra no endereço).
   ============================================================ */
const SVC_SRC = path.join(__dirname, 'services');
const SVC_OUT = path.join(__dirname, 'servicos');
if (!fs.existsSync(SVC_OUT)) { fs.mkdirSync(SVC_OUT, { recursive: true }); }
const services = [];
if (fs.existsSync(SVC_SRC)) {
  for (const file of fs.readdirSync(SVC_SRC).filter(f => f.endsWith('.md')).sort()) {
    const { data, content } = matter(fs.readFileSync(path.join(SVC_SRC, file), 'utf8'));
    const slug = file.replace(/\.md$/, '').replace(/^\d+-/, '');
    const url = `${SITE_URL}/servicos/${slug}.html`;
    const wa = waLink(data.whatsapp || 'Gostaria de falar com a GAT.');
    const faq = Array.isArray(data.faq) ? data.faq : [];
    const related = pick(data.related);
    fs.writeFileSync(path.join(SVC_OUT, slug + '.html'), shell({
      title: `${data.seo_title || data.title} | GAT`, description: data.description || '', url,
      head: ld({
        '@context': 'https://schema.org', '@type': 'Service', name: data.seo_title || data.title,
        description: data.description, serviceType: data.tag, areaServed: 'BR', url,
        provider: {
          '@type': 'LegalService', name: NOME, url: SITE_URL, telephone: '+55 92 98126-7195',
          address: { '@type': 'PostalAddress', addressLocality: 'Manaus', addressRegion: 'AM', addressCountry: 'BR' },
        },
      }) + faqLd(faq),
      main: `<div class="capa"><div class="wrap">
<p class="cat">${esc(data.tag)}</p>
${h1(data.title || '')}
<p class="lead">${esc(data.lead)}</p>
${data.resumo ? '' : `<a class="bt claro" href="${wa}" target="_blank" rel="noopener noreferrer">Falar com o advogado</a>`}
</div></div>
<div class="wrap corpo">
${lateral('')}
<div class="texto" id="texto">
${data.resumo ? `<div class="resumo"><h2>Em resumo</h2><p>${esc(data.resumo)}</p><a class="bt" href="${wa}" target="_blank" rel="noopener noreferrer">Falar com o advogado</a></div>` : ''}
<div class="md">${wrapTables(marked.parse(content || ''))}</div>
${faq.length ? `<h2 class="sub">Perguntas frequentes</h2>\n${faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('\n')}` : ''}
<div class="azul"><p>${esc(data.chamada || 'A sua situação envolve este assunto?')}</p><a class="bt claro" href="${wa}" target="_blank" rel="noopener noreferrer">Falar com o advogado</a></div>
${related.length ? `<h2 class="sub">Leia também</h2>\n${links(related)}` : ''}
</div>
</div>`,
      scripts: CENAS,
    }));
    services.push(slug);
  }
}

/* ============================================================
   Páginas institucionais /escritorio/*.html
   Lê /institucional/*.md (o número define a ordem; "index" é a principal).
   Só afirmar o que é verdadeiro: sem inventar equipe, setores, números ou casos.
   ============================================================ */
const INS_SRC = path.join(__dirname, 'institucional');
const INS_OUT = path.join(__dirname, 'escritorio');
if (!fs.existsSync(INS_OUT)) { fs.mkdirSync(INS_OUT, { recursive: true }); }
const inst = fs.readdirSync(INS_SRC).filter(f => f.endsWith('.md')).sort().map(file => {
  const { data, content } = matter(fs.readFileSync(path.join(INS_SRC, file), 'utf8'));
  const slug = file.replace(/\.md$/, '').replace(/^\d+-/, '');
  return { data, content, slug, href: slug === 'index' ? '/escritorio/' : `/escritorio/${slug}.html` };
});
for (const p of inst) {
  fs.writeFileSync(path.join(INS_OUT, p.slug + '.html'), shell({
    title: p.data.seo_title, description: p.data.description, url: SITE_URL + p.href,
    main: `<div class="capa${p.data.cena ? ' com-cena' : ''}">${p.data.cena ? `<canvas id="cena-${p.data.cena}" aria-hidden="true"></canvas>` : ''}<div class="wrap">
<p class="cat">Institucional</p>
${latim(h1(p.data.title))}
<p class="lead">${esc(p.data.lead)}</p>
</div></div>
<div class="wrap corpo">
<nav class="menu" aria-label="Institucional">${inst.map(o => `<a href="${o.href}"${o === p ? ' aria-current="page"' : ''}>${latim(esc(o.data.title))}</a>`).join('')}<a href="/privacidade.html">Política de Privacidade</a></nav>
<div class="texto"><div class="md">${latim(marked.parse(p.content))}</div></div>
</div>`,
    scripts: p.data.cena ? CENAS : '',
  }));
}

/* ============================================================
   Página /contadores/ (texto em /paginas/contadores.md).
   Lista sozinha os artigos com tag "Contadores".
   ============================================================ */
{
  const { data, content } = matter(fs.readFileSync(path.join(__dirname, 'paginas', 'contadores.md'), 'utf8'));
  const out = path.join(__dirname, 'contadores');
  fs.mkdirSync(out, { recursive: true });
  const wa = waLink(data.whatsapp);
  const bt = c => `<a class="bt${c}" href="${wa}" target="_blank" rel="noopener noreferrer">Falar com o advogado</a>`;
  fs.writeFileSync(path.join(out, 'index.html'), shell({
    title: data.seo_title, description: data.description, url: `${SITE_URL}/contadores/`,
    main: `<div class="capa"><div class="wrap">
${h1(data.title)}
<p class="lead">${esc(data.lead)}</p>
${bt(' claro')}
</div></div>
<div class="wrap corpo">
${lateral('')}
<div class="texto" id="texto"><div class="md">${marked.parse(content)}</div>
<h2 class="sub">Artigos para contadores</h2>
${links(index.filter(a => a.tag === 'Contadores'))}
<div class="azul"><p>${esc(data.chamada)}</p>${bt(' claro')}</div>
</div>
</div>`,
    scripts: CENAS,
  }));
}

// ---------------------------------------------------------------
// sitemap.xml — lista todas as páginas do site para o Google
// descobrir automaticamente artigos novos, sem indexação manual.
// ---------------------------------------------------------------
const today = new Date().toISOString().split('T')[0];
const toIsoDate = d => { try { return new Date(d).toISOString().split('T')[0]; } catch { return today; } };

const sitemapUrls = [
  { loc: `${SITE_URL}/`, lastmod: today },
  { loc: `${SITE_URL}/artigos/`, lastmod: today },
  { loc: `${SITE_URL}/contadores/`, lastmod: today },
  { loc: `${SITE_URL}/privacidade.html`, lastmod: today },
  ...inst.map(p => ({ loc: SITE_URL + p.href, lastmod: today })),
  ...services.map(s => ({ loc: `${SITE_URL}/servicos/${s}.html`, lastmod: today })),
  ...index.map(a => ({
    loc: `${SITE_URL}/artigos/${a.slug}.html`,
    lastmod: a.date ? toIsoDate(a.date) : today,
  })),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
  </url>`).join('\n')}
</urlset>`;

fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), sitemapXml);

// robots.txt — aponta o Google direto para o sitemap
const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
fs.writeFileSync(path.join(__dirname, 'robots.txt'), robotsTxt);

console.log(`GAT build: ${index.length} artigo(s) e ${services.length} página(s) de serviço gerados. Sitemap com ${sitemapUrls.length} URL(s).`);
