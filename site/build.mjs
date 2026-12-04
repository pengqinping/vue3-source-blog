#!/usr/bin/env node
// 构建 GitHub Pages 静态站点：把 site/guide/*.md 与 articles/*.md 转成 docs/ 下的静态 HTML。
// 零依赖，node site/build.mjs 即可。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseFrontmatter, renderMarkdown } from "./lib/markdown.mjs";
import { SITE, GUIDE, SOURCE } from "./config.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SITE_DIR = path.join(ROOT, "site");
const OUT = path.join(ROOT, "docs");
const GUIDE_SRC = path.join(SITE_DIR, "guide");
const ARTICLES_SRC = path.join(ROOT, "articles");
const DEMOS_SRC = path.join(SITE_DIR, "demos");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// 清空并重建输出目录（保留 .nojekyll）
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "guide"), { recursive: true });
fs.mkdirSync(path.join(OUT, "source"), { recursive: true });
fs.mkdirSync(path.join(OUT, "demos"), { recursive: true });
fs.mkdirSync(path.join(OUT, "assets", "covers"), { recursive: true });
fs.mkdirSync(path.join(OUT, "assets", "diagrams"), { recursive: true });
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");

// 复制静态资源
for (const dir of ["covers", "diagrams"]) {
  const src = path.join(ROOT, dir);
  if (!fs.existsSync(src)) continue;
  for (const f of fs.readdirSync(src)) {
    if (f.endsWith(".png") || f.endsWith(".jpg") || f.endsWith(".svg")) {
      fs.copyFileSync(path.join(src, f), path.join(OUT, "assets", dir, f));
    }
  }
}
// 递归复制 demos 目录（html + assets 等）
if (fs.existsSync(DEMOS_SRC)) {
  const copyDir = (src, dst) => {
    fs.mkdirSync(dst, { recursive: true });
    for (const f of fs.readdirSync(src)) {
      const s = path.join(src, f), d = path.join(dst, f);
      if (fs.statSync(s).isDirectory()) copyDir(s, d);
      else fs.copyFileSync(s, d);
    }
  };
  copyDir(DEMOS_SRC, path.join(OUT, "demos"));
}
// 复制样式与脚本
fs.copyFileSync(path.join(SITE_DIR, "assets", "style.css"), path.join(OUT, "assets", "style.css"));
fs.copyFileSync(path.join(SITE_DIR, "assets", "app.js"), path.join(OUT, "assets", "app.js"));
fs.copyFileSync(path.join(SITE_DIR, "assets", "highlight.min.js"), path.join(OUT, "assets", "highlight.min.js"));
fs.copyFileSync(path.join(SITE_DIR, "assets", "favicon.svg"), path.join(OUT, "assets", "favicon.svg"));

const levelColor = { 基础: "green", 进阶: "blue", 高级: "purple" };

function nav(base) {
  return `<header class="topbar">
  <a class="brand" href="${base}index.html"><span class="logo">V3</span><span>${esc(SITE.title)}</span></a>
  <nav>
    <a href="${base}index.html">首页</a>
    <a href="${base}guide/index.html">入门教程</a>
    <a href="${base}source/index.html">源码手记</a>
  </nav>
</header>`;
}

function footer() {
  return `<footer class="footer">
  <p>Vue 3 源码锁定 v3.5.46 · 源码摘录遵循 Vue MIT 许可</p>
  <p><a href="https://github.com/${SITE.repo}" target="_blank" rel="noopener">GitHub 仓库</a> · 从入门到源码，一条完整学习路径</p>
</footer>`;
}

function page({ title, body, base = "", description = "", extraHead = "" }) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="${esc(description || SITE.subtitle)}">
<title>${esc(title)} · ${esc(SITE.title)}</title>
<link rel="icon" type="image/svg+xml" href="${base}assets/favicon.svg">
<link rel="stylesheet" href="${base}assets/style.css">
${extraHead}
</head>
<body>
${nav(base)}
${body}
${footer()}
<script src="${base}assets/highlight.min.js"></script>
<script src="${base}assets/app.js"></script>
</body>
</html>`;
}

// ---------- 首页 ----------
function guideCards(base) {
  return GUIDE.map((g) => `<a class="card" href="${base}guide/${g.file.replace(/\.md$/, ".html")}">
    <div class="card-top"><span class="badge ${levelColor[g.level]}">${g.level}</span><span class="num">${g.num}</span></div>
    <h3>${esc(g.title)}</h3>
    <p>${esc(g.summary)}</p>
    <span class="card-link">阅读 + 交互 Demo →</span>
  </a>`).join("");
}
function sourceCards(base) {
  return SOURCE.map((s) => `<a class="card small" href="${base}source/${s.num}.html">
    <div class="card-top"><span class="num">${s.num}</span></div>
    <h3>${esc(s.title)}</h3>
    ${s.demo ? '<span class="card-link">含 mini 实现 →</span>' : '<span class="card-link">阅读 →</span>'}
  </a>`).join("");
}
const homeBody = `<main class="home">
  <section class="hero">
    <div class="hero-inner">
      <h1>${esc(SITE.title)}</h1>
      <p class="hero-sub">${esc(SITE.subtitle)}</p>
      <div class="hero-actions">
        <a class="btn primary" href="guide/index.html">从零开始学 Vue →</a>
        <a class="btn ghost" href="source/index.html">直接读源码系列</a>
      </div>
      <div class="hero-stats">
        <span><strong>12</strong> 篇入门教程</span>
        <span><strong>12</strong> 个交互 Demo</span>
        <span><strong>12</strong> 篇源码解析</span>
      </div>
    </div>
  </section>
  <section class="section">
    <div class="section-head"><h2>入门到高级 · 12 篇</h2><p>每篇配一个浏览器内可交互的 Demo，边学边练</p></div>
    <div class="cards">${guideCards("")}</div>
  </section>
  <section class="section alt">
    <div class="section-head"><h2>源码手记 · 12 篇</h2><p>真实源码摘录 + 图示 + mini 实现，读懂 Vue 3 内核</p></div>
    <div class="cards">${sourceCards("")}</div>
  </section>
</main>`;
fs.writeFileSync(path.join(OUT, "index.html"), page({ title: "首页", body: homeBody, base: "", description: SITE.subtitle }));

// ---------- 入门系列列表页 ----------
const gIndexBase = "../";
const guideIndexBody = `<main class="content">
  <div class="breadcrumb"><a href="${gIndexBase}index.html">首页</a> / 入门到高级</div>
  <h1>入门到高级 · 12 篇</h1>
  <p class="lead">从第一个 Vue 应用开始，一路走到手写渲染函数，最后衔接源码系列。每篇都配一个可交互 Demo。</p>
  <div class="cards">${guideCards(gIndexBase)}</div>
</main>`;
fs.writeFileSync(path.join(OUT, "guide", "index.html"), page({ title: "入门到高级", body: guideIndexBody, base: "../", description: "Vue 3 从入门到高级 12 篇教程，每篇配交互 Demo" }));

// ---------- 源码系列列表页 ----------
const sIndexBase = "../";
const sourceIndexBody = `<main class="content">
  <div class="breadcrumb"><a href="${sIndexBase}index.html">首页</a> / 源码手记</div>
  <h1>Vue 3 源码手记 · 12 篇</h1>
  <p class="lead">锁定 Vue v3.5.46 源码，逐篇拆解响应式、编译器、运行时。建议在读完入门系列后再来。</p>
  <div class="cards">${sourceCards(sIndexBase)}</div>
</main>`;
fs.writeFileSync(path.join(OUT, "source", "index.html"), page({ title: "源码手记", body: sourceIndexBody, base: "../", description: "Vue 3 源码解析 12 篇" }));

// ---------- 教程文章页 ----------
function guidePage(g, idx) {
  const base = "../";
  const mdPath = path.join(GUIDE_SRC, g.file);
  if (!fs.existsSync(mdPath)) { console.warn("缺少教程:", mdPath); return; }
  const raw = fs.readFileSync(mdPath, "utf8");
  const { front, body } = parseFrontmatter(raw);
  const { html, headings } = renderMarkdown(body, { assetBase: `${base}assets/` });
  const title = front.title || g.title;
  const prev = GUIDE[idx - 1];
  const next = GUIDE[idx + 1];
  const toc = headings.filter((h) => h.level === 2).map((h) => `<a href="#${h.id}">${esc(h.text)}</a>`).join("");

  const demoBlock = g.demo ? `<section class="demo-section">
    <div class="demo-head"><h2>动手试试 · ${esc(g.demoTitle || "交互 Demo")}</h2><a class="demo-open" href="${base}${g.demo}" target="_blank" rel="noopener">全屏打开 ↗</a></div>
    <iframe class="demo-frame" src="${base}${g.demo}" title="${esc(g.demoTitle || "交互 Demo")}" loading="lazy"></iframe>
    <p class="demo-tip">这是一个真实 Vue 3 驱动的交互页面，可以直接点击、输入观察效果。</p>
  </section>` : "";

  const navLinks = `<div class="article-nav">
    ${prev ? `<a class="prev" href="${base}guide/${prev.file.replace(/\.md$/, ".html")}">← ${esc(prev.title)}</a>` : "<span></span>"}
    ${next ? `<a class="next" href="${base}guide/${next.file.replace(/\.md$/, ".html")}">${esc(next.title)} →</a>` : '<a class="next" href="' + base + 'source/index.html">进入源码系列 →</a>'}
  </div>`;

  const bodyHtml = `<main class="article">
  <div class="breadcrumb"><a href="${base}index.html">首页</a> / <a href="${base}guide/index.html">入门到高级</a> / ${esc(g.title)}</div>
  <div class="article-head">
    <span class="badge ${levelColor[g.level]}">${g.level}</span>
    <h1>${esc(title)}</h1>
    ${front.digest ? `<p class="digest">${esc(front.digest)}</p>` : ""}
  </div>
  <div class="article-layout">
    <aside class="toc"><div class="toc-title">目录</div>${toc}</aside>
    <article class="markdown">${html}${demoBlock}${navLinks}</article>
  </div>
</main>`;
  fs.writeFileSync(path.join(OUT, "guide", g.file.replace(/\.md$/, ".html")), page({ title, body: bodyHtml, base: "../", description: front.digest || g.summary }));
}
GUIDE.forEach(guidePage);

// ---------- 源码文章页 ----------
SOURCE.forEach((s, idx) => {
  const base = "../";
  const mdPath = path.join(ARTICLES_SRC, s.file);
  if (!fs.existsSync(mdPath)) { console.warn("缺少源码文章:", mdPath); return; }
  const raw = fs.readFileSync(mdPath, "utf8");
  const { front, body } = parseFrontmatter(raw);
  const { html, headings } = renderMarkdown(body, { assetBase: `${base}assets/` });
  const title = front.title || s.title;
  const prev = SOURCE[idx - 1];
  const next = SOURCE[idx + 1];
  const toc = headings.filter((h) => h.level === 2 || h.level === 1).map((h) => `<a href="#${h.id}">${esc(h.text)}</a>`).join("");
  const navLinks = `<div class="article-nav">
    ${prev ? `<a class="prev" href="${base}source/${prev.num}.html">← ${esc(prev.title)}</a>` : '<span></span>'}
    ${next ? `<a class="next" href="${base}source/${next.num}.html">${esc(next.title)} →</a>` : '<a class="next" href="' + base + 'guide/index.html">回到入门系列 →</a>'}
  </div>`;
  const bodyHtml = `<main class="article">
  <div class="breadcrumb"><a href="${base}index.html">首页</a> / <a href="${base}source/index.html">源码手记</a> / ${esc(s.title)}</div>
  <div class="article-head source-head">
    <span class="badge dark">源码</span>
    <h1>${esc(title)}</h1>
    ${front.digest ? `<p class="digest">${esc(front.digest)}</p>` : ""}
  </div>
  <div class="article-layout">
    <aside class="toc"><div class="toc-title">目录</div>${toc}</aside>
    <article class="markdown">${html}${navLinks}</article>
  </div>
</main>`;
  fs.writeFileSync(path.join(OUT, "source", `${s.num}.html`), page({ title, body: bodyHtml, base: "../", description: front.digest || s.title }));
});

console.log("✓ 构建完成，输出目录:", OUT);
console.log("  入门教程:", GUIDE.length, "篇");
console.log("  源码手记:", SOURCE.length, "篇");
console.log("  交互 Demo:", fs.readdirSync(path.join(OUT, "demos")).length, "个");
