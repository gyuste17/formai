// Genera páginas estáticas SEO + GEO en dist/blog/index.html y dist/blog/<slug>/index.html.
// Se ejecuta tras vite build + prerender + build-course-pages. Fuente de datos: src/data/blogPosts.js.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { blogPosts } = await import(pathToFileURL(path.join(root, 'src/data/blogPosts.js')).href);
const SITE_URL = 'https://formai.es';
const dist = path.join(root, 'dist');
if (!fs.existsSync(dist)) { console.error('dist/ no existe. Ejecuta vite build primero.'); process.exit(1); }

const publishedPosts = blogPosts.filter((p) => p.status === 'published');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const today = new Date().toISOString().slice(0, 10);

const CSS = `
:root{--bg:#f8fafc;--card:#fff;--tx:#0f172a;--tx2:#334155;--mut:#475569;--ac:#15798a;--ac2:#4f46e5;--bd:#cbd5e1;--soft:#e6f7f9}
@media(prefers-color-scheme:dark){:root{--bg:#020617;--card:#0b1329;--tx:#f8fafc;--tx2:#cbd5e1;--mut:#94a3b8;--ac:#38bdf8;--ac2:#818cf8;--bd:#1e293b;--soft:#0c4a6e}}
*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth}
body{font-family:Inter,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:var(--bg);color:var(--tx);line-height:1.7}
a{color:var(--ac)}.w{max-width:920px;margin:0 auto;padding:0 20px}
header.top{border-bottom:1px solid var(--bd);background:var(--card)}
header.top .w{display:flex;align-items:center;justify-content:space-between;height:64px;gap:12px}
header.top img{height:40px;width:auto}
header.top nav{display:flex;align-items:center;gap:18px}
header.top nav a{white-space:nowrap;font-weight:600;text-decoration:none;font-size:.95rem}
@media(max-width:560px){header.top nav a:not(:last-child){display:none}}
.crumbs{font-size:.85rem;color:var(--mut);padding:20px 0 8px}.crumbs a{color:var(--mut);text-decoration:none}
.crumbs a:hover{text-decoration:underline}
h1,h2,h3{font-family:Outfit,Inter,sans-serif;line-height:1.25}
.hero{padding:16px 0 28px}
.hero h1{font-size:clamp(1.75rem,3.6vw,2.5rem);font-weight:800;margin:12px 0 14px}
.meta{display:flex;flex-wrap:wrap;gap:12px;align-items:center;font-size:.88rem;color:var(--mut);margin-bottom:10px}
.badge{display:inline-block;background:var(--soft);color:var(--ac);font-weight:700;font-size:.78rem;padding:4px 12px;border-radius:99px}
.lead{font-size:1.1rem;color:var(--tx2);border-left:4px solid var(--ac);padding-left:16px;margin-top:12px}
.cover{margin:20px 0 28px;border-radius:16px;overflow:hidden;border:1px solid var(--bd)}
.cover img{width:100%;max-height:420px;object-fit:cover;display:block}
.tldr{background:var(--card);border:2px solid var(--ac);border-radius:16px;padding:22px 24px;margin-bottom:32px}
.tldr b{display:block;color:var(--ac);font-size:.92rem;margin-bottom:8px;text-transform:uppercase;letter-spacing:.04em}
.tldr p{color:var(--tx);margin:0}
article.body h2{font-size:1.45rem;font-weight:800;margin:34px 0 14px}
article.body p{margin-bottom:16px;color:var(--tx2)}
article.body ul{padding-left:22px;margin-bottom:18px;color:var(--tx2)}
article.body li{margin-bottom:8px}
article.body a.external-source-link{font-weight:600;text-decoration:underline}
.alert-box{background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.35);border-radius:12px;padding:16px 18px;margin:24px 0;color:var(--tx)}
.case-box{background:var(--card);border:1px solid var(--bd);border-left:4px solid #10b981;border-radius:0 12px 12px 0;padding:20px;margin:28px 0}
.case-box h3{color:#10b981;margin-bottom:10px;font-size:1.15rem}
.table-wrap{overflow-x:auto;margin:22px 0;border:1px solid var(--bd);border-radius:12px;background:var(--card)}
table{width:100%;border-collapse:collapse;text-align:left;font-size:.94rem}
th,td{padding:12px 16px;border-bottom:1px solid var(--bd)}
thead tr{background:var(--soft)}
tbody tr:last-child td{border-bottom:0}
.article-figure{margin:26px 0}
.article-figure img{width:100%;max-height:300px;object-fit:cover;border-radius:12px;display:block;border:1px solid var(--bd)}
.article-figure figcaption{font-size:.85rem;color:var(--mut);text-align:center;margin-top:8px}
section.faqs{margin-top:40px;padding-top:28px;border-top:1px solid var(--bd)}
section.faqs h2{font-size:1.4rem;margin-bottom:16px}
details{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:14px 18px;margin-bottom:10px}
summary{cursor:pointer;font-weight:700}
details p{margin-top:8px;color:var(--tx2)}
.cta{background:linear-gradient(135deg,var(--ac),var(--ac2));color:#fff;border-radius:20px;padding:30px 24px;text-align:center;margin:40px 0}
.cta h2{margin-bottom:10px;font-size:1.5rem}
.cta p{color:rgba(255,255,255,.92);max-width:580px;margin:0 auto 18px}
.btn{display:inline-block;background:#fff;color:#0f172a!important;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:99px;margin:6px}
.btn.alt{background:rgba(255,255,255,.16);color:#fff!important;border:2px solid #fff}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px;margin-top:18px}
.card{display:flex;flex-direction:column;background:var(--card);border:1px solid var(--bd);border-radius:16px;overflow:hidden;text-decoration:none;color:var(--tx);transition:transform .2s,border-color .2s}
.card:hover{transform:translateY(-3px);border-color:var(--ac)}
.card img{width:100%;height:170px;object-fit:cover;display:block}
.card .body{padding:18px;display:flex;flex-direction:column;gap:8px;flex:1}
.card .cat{font-size:.76rem;font-weight:700;color:var(--ac);text-transform:uppercase;letter-spacing:.04em}
.card h2{font-size:1.1rem;font-weight:700}
.card p{font-size:.9rem;color:var(--mut);flex:1}
.card .go{font-weight:700;color:var(--ac);font-size:.92rem;margin-top:6px}
footer{border-top:1px solid var(--bd);padding:28px 0;color:var(--mut);font-size:.88rem;margin-top:40px}
footer a{color:var(--mut);margin-right:14px;text-decoration:none}
footer a:hover{color:var(--ac)}
`;

const org = {
  '@type': 'EducationalOrganization',
  '@id': `${SITE_URL}/#organization`,
  name: 'FormAI',
  url: `${SITE_URL}/`,
};

const head = ({ title, desc, url, keywords, ogType = 'website', image, publishedAt, ld }) => `<!DOCTYPE html>
<html lang="es"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${keywords ? `<meta name="keywords" content="${esc(keywords)}">` : ''}
<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#56A9F8">
<link rel="icon" type="image/png" href="/logos/formAI/favicon-48.png">
<meta property="og:type" content="${ogType}"><meta property="og:locale" content="es_ES"><meta property="og:site_name" content="FormAI">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${image || `${SITE_URL}/images/formai_linkedin_ai_prod.jpg`}">
${publishedAt ? `<meta property="article:published_time" content="${esc(publishedAt)}">` : ''}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Outfit:wght@600;800&display=swap" media="print" onload="this.media='all'">
<style>${CSS}</style>
<script type="application/ld+json">${json(ld)}</script>
</head><body>
<header class="top"><div class="w"><a href="/"><img src="/logos/formAI/1-removebg-preview-trimmed.webp" alt="FormAI" width="120" height="40"></a>
<nav><a href="/cursos/">Cursos de IA</a><a href="/blog/">Blog</a><a href="/#calculadora">Calculadora FUNDAE</a><a href="/#contacto">Contacto</a></nav></div></header>`;

const foot = `<footer><div class="w"><p>FormAI · Formación bonificada para empresas. Gestión FUNDAE a través de Full Equipe S.L., entidad organizadora homologada.</p>
<p style="margin-top:8px"><a href="/">Inicio</a><a href="/cursos/">Cursos</a><a href="/blog/">Blog</a><a href="/aviso-legal.html">Aviso legal</a><a href="/politica-privacidad.html">Privacidad</a><a href="/politica-cookies.html">Cookies</a></p></div></footer></body></html>`;

function buildBlogIndex() {
  const url = `${SITE_URL}/blog/`;
  const title = 'Blog y Guías FUNDAE e IA para Empresas | FormAI';
  const desc = 'Guías prácticas sobre crédito FUNDAE, Artículo 4 del EU AI Act, bonificación de cursos de Inteligencia Artificial y formación in-company para empresas en España.';
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      org,
      {
        '@type': 'Blog',
        '@id': `${url}#blog`,
        name: 'Blog de FormAI',
        description: desc,
        url,
        inLanguage: 'es',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'ItemList',
        itemListElement: publishedPosts.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${SITE_URL}/blog/${p.slug}/`,
          name: p.title,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: url },
        ],
      },
    ],
  };

  const cards = publishedPosts.map((p) => `
    <a class="card" href="/blog/${p.slug}/">
      <img src="${esc(p.coverImage)}" alt="${esc(p.title)}" loading="lazy">
      <div class="body">
        <span class="cat">${esc(p.category)} · ${esc(p.publishedAt)}</span>
        <h2>${esc(p.title)}</h2>
        <p>${esc(p.excerpt)}</p>
        <span class="go">Leer guía completa →</span>
      </div>
    </a>`).join('');

  return head({ title, desc, url, ld }) + `
<main class="w">
  <p class="crumbs"><a href="/">Inicio</a> › Blog</p>
  <div class="hero">
    <span class="badge">Guías Técnicas FUNDAE e IA</span>
    <h1>Blog de Formación Bonificada e Inteligencia Artificial</h1>
    <p class="lead">Recursos prácticos para RRHH, dirección y equipos sobre crédito FUNDAE, cumplimiento del EU AI Act y capacitación en herramientas de IA.</p>
  </div>
  <div class="cards">${cards}</div>
  <div class="cta">
    <h2>¿Quieres calcular el crédito FUNDAE de tu empresa?</h2>
    <p>Estimación gratuita al instante según tu plantilla o análisis personalizado sin compromiso.</p>
    <a class="btn" href="/#calculadora">Abrir calculadora FUNDAE</a>
    <a class="btn alt" href="/#contacto">Solicitar propuesta</a>
  </div>
</main>` + foot;
}

function buildBlogPost(post) {
  const url = `${SITE_URL}/blog/${post.slug}/`;
  const imgUrl = `${SITE_URL}${post.coverImage}`;
  const graph = [
    org,
    {
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      headline: post.title,
      description: post.metaDescription,
      datePublished: post.publishedAt,
      dateModified: post.publishedAt,
      inLanguage: 'es',
      image: imgUrl,
      keywords: (post.tags || []).join(', '),
      author: {
        '@type': 'Person',
        name: 'Guillermo Yuste',
        url: `${SITE_URL}/`,
      },
      publisher: { '@id': `${SITE_URL}/#organization` },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': url,
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog/` },
        { '@type': 'ListItem', position: 3, name: post.title, item: url },
      ],
    },
  ];

  if (post.faqs && post.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: post.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }

  const related = publishedPosts.filter((p) => p.slug !== post.slug).slice(0, 2);

  return head({
    title: post.metaTitle || post.title,
    desc: post.metaDescription || post.excerpt,
    url,
    keywords: (post.tags || []).join(', '),
    ogType: 'article',
    image: imgUrl,
    publishedAt: post.publishedAt,
    ld: { '@context': 'https://schema.org', '@graph': graph },
  }) + `
<main class="w">
  <p class="crumbs"><a href="/">Inicio</a> › <a href="/blog/">Blog</a> › ${esc(post.category)}</p>
  <div class="hero">
    <div class="meta">
      <span class="badge">${esc(post.category)}</span>
      <span>📅 ${esc(post.publishedAt)}</span>
      <span>⏱ ${esc(post.readTime)}</span>
    </div>
    <h1>${esc(post.title)}</h1>
    <p class="lead">${esc(post.excerpt)}</p>
  </div>
  <div class="cover"><img src="${esc(post.coverImage)}" alt="${esc(post.title)}"></div>
  <div class="tldr">
    <b>Resumen Ejecutivo (TL;DR)</b>
    <p>${esc(post.tldr)}</p>
  </div>
  <article class="body">
    ${post.contentHtml || ''}
  </article>
  ${post.faqs && post.faqs.length ? `
  <section class="faqs">
    <h2>Preguntas frecuentes</h2>
    ${post.faqs.map((f) => `<details><summary>${esc(f.question)}</summary><p>${esc(f.answer)}</p></details>`).join('')}
  </section>` : ''}
  <div class="cta">
    <h2>¿Hablamos de la formación en IA de tu equipo?</h2>
    <p>Calcula tu crédito FUNDAE o solicita una propuesta adaptada con formadores en activo y gestión integral mediante Full Equipe S.L.</p>
    <a class="btn" href="/#calculadora">Calcular crédito FUNDAE</a>
    <a class="btn alt" href="/#contacto">Contactar con FormAI</a>
  </div>
  ${related.length ? `
  <section style="margin-top:36px">
    <h2 style="font-size:1.35rem;margin-bottom:14px">Otras guías que te pueden interesar</h2>
    <div class="cards">
      ${related.map((r) => `
      <a class="card" href="/blog/${r.slug}/">
        <img src="${esc(r.coverImage)}" alt="${esc(r.title)}" loading="lazy">
        <div class="body">
          <span class="cat">${esc(r.category)}</span>
          <h2>${esc(r.title)}</h2>
          <span class="go">Leer guía →</span>
        </div>
      </a>`).join('')}
    </div>
  </section>` : ''}
</main>` + foot;
}

const write = (rel, html) => {
  const f = path.join(dist, rel, 'index.html');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html, 'utf-8');
};

write('blog', buildBlogIndex());
publishedPosts.forEach((p) => write(`blog/${p.slug}`, buildBlogPost(p)));
console.log(`Generadas ${publishedPosts.length + 1} páginas de blog en dist/blog/ (${today}).`);

// Actualiza dist/sitemap.xml de forma idempotente
const blogUrls = [`${SITE_URL}/blog/`, ...publishedPosts.map((p) => `${SITE_URL}/blog/${p.slug}/`)];
const smPath = path.join(dist, 'sitemap.xml');
if (fs.existsSync(smPath)) {
  let sm = fs.readFileSync(smPath, 'utf-8');
  const entries = blogUrls
    .filter((u) => !sm.includes(`<loc>${u}</loc>`))
    .map((u) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.endsWith('/blog/') ? 'weekly' : 'monthly'}</changefreq>\n    <priority>${u.endsWith('/blog/') ? '0.9' : '0.8'}</priority>\n  </url>\n`)
    .join('');
  if (entries) {
    sm = sm.replace('</urlset>', `${entries}</urlset>`);
    fs.writeFileSync(smPath, sm, 'utf-8');
  }
}

// Actualiza dist/llms.txt de forma idempotente
const llmsPath = path.join(dist, 'llms.txt');
if (fs.existsSync(llmsPath) && !fs.readFileSync(llmsPath, 'utf-8').includes('/blog/')) {
  const block = `\n## Blog y Guías Técnicas (FUNDAE e IA)\n- [Índice del Blog FormAI](${SITE_URL}/blog/): Guías prácticas sobre crédito FUNDAE, EU AI Act y formación en IA.\n${publishedPosts.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}/): ${p.excerpt}`).join('\n')}\n`;
  fs.appendFileSync(llmsPath, block, 'utf-8');
}
