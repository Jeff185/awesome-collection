import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadData, loadInspirations, loadMaterials, loadTiktok } from "./data.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const base = (process.env.BASE_PATH || "").replace(/\/$/, "");
const site = "https://jeff185.github.io/awesome-collection";
const repo = "https://github.com/Jeff185/awesome-collection";
const fontAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const { categories, items } = loadData();
const inspirations = loadInspirations();
const materials = loadMaterials();
const tiktok = loadTiktok();
const categoryById = new Map(categories.map((category) => [category.id, category]));
const tagged = items.map((item) => ({
  ...item,
  categoryName: categoryById.get(item.category).name,
}));
const tags = [...new Set(tagged.flatMap((item) => item.tags))];

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

const pages = [];

pages.push({
  path: "/",
  file: "index.html",
  title: "收藏册",
  description: "标过星的 GitHub 仓库，以及从 X、B 站和 TikTok 收来的参考。",
  section: "home",
});

pages.push({
  path: "/github/",
  file: "github/index.html",
  title: "GitHub 仓库，收藏册",
  description: "只收录 Jeff185 在 GitHub 上标过星的仓库。",
  heading: "GitHub 仓库",
  lede: "只收录 GitHub 上标过星的项目，按类翻。",
  currentCategory: "",
  currentTag: "",
  section: "repos",
  entries: tagged,
});

for (const category of categories) {
  pages.push({
    path: `/c/${category.id}/`,
    file: `c/${category.id}/index.html`,
    title: `${category.name}，收藏册`,
    description: category.blurb,
    heading: category.name,
    lede: category.blurb,
    currentCategory: category.id,
    currentTag: "",
    section: "repos",
    entries: tagged.filter((item) => item.category === category.id),
  });
}

for (const tag of tags) {
  pages.push({
    path: `/t/${encodeURIComponent(tag)}/`,
    file: `t/${tag}/index.html`,
    title: `${tag}，收藏册`,
    description: `册子里标了${tag}的条目。`,
    heading: tag,
    lede: "册子里标了这个词的条目。",
    currentCategory: "",
    currentTag: tag,
    section: "repos",
    entries: tagged.filter((item) => item.tags.includes(tag)),
  });
}

pages.push({
  path: "/x/",
  file: "x/index.html",
  title: "X 灵感",
  description: "从 X 上收来的做法，按编号记着。",
  heading: "X 灵感",
  lede: "从 X 上收来的做法，按编号记着。",
  section: "x",
  inspirations,
});

pages.push({
  path: "/bili/",
  file: "bili/index.html",
  title: "B站素材",
  description: "从 B 站收来的画面，记下参考片段和用途。",
  heading: "B站素材",
  lede: "从 B 站收来的画面，记下片段和要拿来做什么。",
  section: "bili",
  materials,
});

pages.push({
  path: "/tiktok/",
  file: "tiktok/index.html",
  title: "TikTok 素材",
  description: "从 TikTok 收来的画面，记下用途。",
  heading: "TikTok 素材",
  lede: "从 TikTok 收来的画面，记下要拿来做什么。",
  section: "tiktok",
  tiktok,
});

const htmlPages = pages.map((page) => ({ ...page, html: render(page) }));
htmlPages.push({
  file: "404.html",
  html: render({
    path: "/404.html",
    title: "没有这一页，收藏册",
    description: "这个地址不在册子里。",
    heading: "没有这一页",
    lede: "链接可能写旧了。",
    currentCategory: "",
    currentTag: "",
    section: "repos",
    entries: [],
    missing: true,
  }),
});

const charset = unique(htmlPages.map((page) => page.html).join("") + readFileSync(join(root, "src/site.js"), "utf8"));
await writeFonts(charset);

for (const page of htmlPages) {
  const file = join(dist, page.file);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page.html);
}

copyFileSync(join(root, "src/site.css"), join(dist, "assets/site.css"));
copyFileSync(join(root, "src/site.js"), join(dist, "assets/site.js"));
copyFileSync(join(root, "src/favicon.svg"), join(dist, "favicon.svg"));
writeFileSync(join(dist, ".nojekyll"), "");

for (const item of tagged) {
  if (!item.preview.startsWith("assets/")) continue;
  copyAsset(item.preview);
}
for (const entry of inspirations) copyAsset(entry.image);
for (const entry of materials) copyAsset(entry.image);
for (const entry of tiktok) copyAsset(entry.image);

console.log(`已生成 ${htmlPages.length} 个页面，${tagged.length} 条仓库，${inspirations.length} 条 X 灵感，${materials.length} 条 B站素材，${tiktok.length} 条 TikTok 素材，字体子集 ${[...charset].length} 个字符。`);

function copyAsset(relativePath) {
  const from = join(root, relativePath);
  if (!existsSync(from)) throw new Error(`文件不存在: ${relativePath}`);
  const dest = join(dist, relativePath);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(from, dest);
}

function render(page) {
  const css = href("/assets/site.css");
  const js = href("/assets/site.js");
  const home = href("/");
  const canonical = page.path === "/" ? `${site}/` : `${site}${page.path}`;
  const nav = categories
    .map((category) => {
      const current = category.id === page.currentCategory ? ' aria-current="page"' : "";
      return `<a href="${esc(href(`/c/${category.id}/`))}"${current}>${esc(category.name)}</a>`;
    })
    .join("");
  const allCurrent = page.path === "/github/" ? ' aria-current="page"' : "";
  const body =
    page.section === "home"
      ? renderHome()
      : page.section === "x"
        ? `${renderMast(page)}${renderX(page)}`
        : page.section === "bili"
          ? `${renderMast(page)}${renderBili(page)}`
          : page.section === "tiktok"
            ? `${renderMast(page)}${renderTiktok(page)}`
            : `${renderMast(page)}${renderRepos(page, nav, allCurrent, home)}`;

  return `<!DOCTYPE html>
<html lang="zh-Hans">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}">
  <link rel="canonical" href="${esc(canonical)}">
  <meta name="theme-color" content="#eaf1f6">
  <meta property="og:title" content="${esc(page.title)}">
  <meta property="og:description" content="${esc(page.description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="zh_CN">
  <link rel="icon" href="${esc(href("/favicon.svg"))}" type="image/svg+xml">
  <link rel="preload" href="${esc(href("/assets/fonts/noto-serif-sc-700.woff2"))}" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${esc(href("/assets/fonts/noto-sans-sc-400.woff2"))}" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${esc(css)}">
</head>
<body>
  <a class="skip" href="#main">跳到内容</a>
  <header class="top">
    <div class="wrap top-bar">
      <a class="wordmark" href="${esc(home)}">收藏册</a>
      ${renderSwitch(page)}
      <a class="quiet" href="${repo}">查看仓库</a>
    </div>
  </header>
  <main id="main">
    <div class="wrap">
      ${body}
    </div>
  </main>
  <footer class="colophon">
    <div class="wrap">
      <p>仓库写在 data/items.yaml，X 灵感写在 data/x-inspirations.yaml，B站素材写在 data/bili-materials.yaml，TikTok 素材写在 data/tiktok-materials.yaml。改完推到 main，Actions 会把它发布到 Pages。</p>
      <p class="foot-links">
        <a href="${repo}">查看仓库</a>
        <a href="${esc(home)}">回到首页</a>
        <a href="${repo}/blob/main/LICENSE">MIT 许可</a>
      </p>
    </div>
  </footer>
  <script src="${esc(js)}" defer></script>
</body>
</html>
`;
}

function renderSwitch(page) {
  const reposCurrent = page.section === "repos" ? ' aria-current="page"' : "";
  const xCurrent = page.section === "x" ? ' aria-current="page"' : "";
  const biliCurrent = page.section === "bili" ? ' aria-current="page"' : "";
  const tiktokCurrent = page.section === "tiktok" ? ' aria-current="page"' : "";
  return `<nav class="switch" aria-label="板块">
        <a href="${esc(href("/github/"))}"${reposCurrent}><span>GitHub 仓库</span><span class="n">${tagged.length}</span></a>
        <a href="${esc(href("/x/"))}"${xCurrent}><span>X 灵感</span><span class="n">${inspirations.length}</span></a>
        <a href="${esc(href("/bili/"))}"${biliCurrent}><span>B站素材</span><span class="n">${materials.length}</span></a>
        <a href="${esc(href("/tiktok/"))}"${tiktokCurrent}><span>TikTok 素材</span><span class="n">${tiktok.length}</span></a>
      </nav>`;
}

function renderMast(page) {
  return `<header class="mast">
        <h1>${esc(page.heading)}</h1>
        <p class="lede">${esc(page.lede)}</p>
      </header>`;
}

function newestRepos() {
  return tagged
    .map((item, index) => ({ item, index }))
    .sort((a, b) => (a.item.added < b.item.added ? 1 : a.item.added > b.item.added ? -1 : b.index - a.index))
    .map((row) => row.item);
}

function renderHome() {
  const repos = newestRepos();
  const repoGate = renderGate({
    href: href("/github/"),
    title: "GitHub 仓库",
    count: tagged.length,
    lede: "只收录标过星的仓库，按类翻。",
    strip: "strip-banners",
    images: repos.slice(0, 3).map((item) => imageSrc(item.preview)),
  });
  const xGate = renderGate({
    href: href("/x/"),
    title: "X 灵感",
    count: inspirations.length,
    lede: "从 X 上收来的做法，按编号记着。",
    strip: "strip-stills",
    images: inspirations.slice(0, 3).map((entry) => imageSrc(entry.image)),
  });
  const biliGate = renderGate({
    href: href("/bili/"),
    title: "B站素材",
    count: materials.length,
    lede: "从 B 站收来的画面，记下片段和用途。",
    strip: "strip-wide",
    images: materials.slice(0, 3).map((entry) => imageSrc(entry.image)),
  });
  const tiktokGate = renderGate({
    href: href("/tiktok/"),
    title: "TikTok 素材",
    count: tiktok.length,
    lede: "从 TikTok 收来的画面，记下用途。",
    strip: "strip-stills",
    images: tiktok.slice(0, 3).map((entry) => imageSrc(entry.image)),
  });
  const recent = [
    ...tiktok.slice(0, 2).map((entry) => ({
      kind: "TikTok 素材",
      title: entry.label,
      note: entry.summary,
      url: entry.url,
      image: imageSrc(entry.image),
      added: entry.added,
    })),
    ...materials.slice(0, 2).map((entry) => ({
      kind: "B站素材",
      title: entry.label,
      note: entry.summary,
      url: entry.url,
      image: imageSrc(entry.image),
      added: entry.added,
    })),
    ...inspirations.slice(0, 2).map((entry) => ({
      kind: "X 灵感",
      title: entry.label,
      note: entry.summary,
      url: entry.url,
      image: imageSrc(entry.image),
      added: entry.added,
    })),
    ...repos.slice(0, 2).map((item) => ({
      kind: "GitHub 仓库",
      title: item.title,
      note: item.note,
      url: item.url,
      image: imageSrc(item.preview),
      added: item.added,
    })),
  ].sort((a, b) => (a.added < b.added ? 1 : a.added > b.added ? -1 : 0));
  const recentHtml = recent
    .map(
      (item) => `<li>
        <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">
          <img src="${esc(item.image)}" alt="">
          <span class="recent-copy">
            <span class="recent-kind">${esc(item.kind)}</span>
            <span class="recent-name">${esc(item.title)}</span>
            <span class="recent-note">${esc(item.note)}</span>
          </span>
          <time datetime="${esc(item.added)}">${esc(item.added)}</time>
        </a>
      </li>`,
    )
    .join("");
  return `<header class="home-mast">
        <h1>收藏册</h1>
        <p class="lede">四块并列：标过星的仓库、从 X 收来的做法，以及 B 站和 TikTok 上的参考画面。</p>
      </header>
      <div class="gates">
        ${repoGate}
        ${xGate}
        ${biliGate}
        ${tiktokGate}
      </div>
      <section class="recent" aria-labelledby="recent-title">
        <h2 id="recent-title">最近收进</h2>
        <ul class="recent-list">${recentHtml}</ul>
      </section>`;
}

function renderGate(gate) {
  const thumbs = gate.images
    .map((src) => `<span class="thumb"><img src="${esc(src)}" alt=""></span>`)
    .join("");
  return `<a class="gate" href="${esc(gate.href)}">
        <div class="gate-head">
          <h2>${esc(gate.title)}</h2>
          <p class="gate-count">${gate.count}</p>
        </div>
        <p class="gate-lede">${esc(gate.lede)}</p>
        <div class="strip ${gate.strip}">${thumbs}</div>
        <span class="gate-go">进入这一块</span>
      </a>`;
}

function imageSrc(path) {
  return String(path).startsWith("assets/") ? href(`/${path}`) : path;
}

function renderRepos(page, nav, allCurrent, home) {
  if (page.missing) return `<p class="empty"><a href="${esc(home)}">回到首页</a></p>`;
  const slips = page.entries.map((item) => renderSlip(item, page.currentTag)).join("");
  return `<nav class="cats" aria-label="分类">
        <a href="${esc(href("/github/"))}"${allCurrent}>全部</a>
        ${nav}
      </nav>
      <form class="find" role="search" method="get" action="${esc(page.path === "/" ? home : href(page.path))}">
        <label for="q">搜索</label>
        <input id="q" name="q" type="search" placeholder="标题、备注或标签" autocomplete="off" enterkeyhint="search">
        <button type="button" id="clear" hidden>清除筛选</button>
      </form>
      <p class="count" role="status" aria-live="polite"><span data-count>${page.entries.length}</span> <span class="unit">条</span></p>
      <p id="empty" class="empty" hidden>没有对上的条目。</p>
      <ul class="slips">${slips}</ul>
      <noscript><p class="noscript">分类和标签可以直接打开。搜索需要脚本。</p></noscript>`;
}

function renderX(page) {
  const cards = page.inspirations
    .map((entry) => {
      const prompt = String(entry.agent_prompt).replace(/\s+/g, " ").trim();
      const handle = entry.handle.replace(/^@/, "");
      return `<li class="slip x-card">
        <a class="frame" href="${esc(entry.url)}" target="_blank" rel="noopener noreferrer">
          <img src="${esc(href(`/${entry.image}`))}" alt="">
        </a>
        <div class="slip-body">
          <div class="x-head">
            <h2 class="x-no">${esc(entry.label)}</h2>
            <time datetime="${esc(entry.added)}">${esc(entry.added)}</time>
          </div>
          <p class="intro">${esc(entry.summary)}</p>
          <p class="x-author">${esc(entry.author)} <span>@${esc(handle)}</span></p>
          <div class="actions">
            <a class="btn btn-open" href="${esc(entry.url)}" target="_blank" rel="noopener noreferrer">去原帖<span class="sr">，在新标签页打开</span></a>
            <button type="button" class="btn btn-copy" data-prompt="${esc(prompt)}">复制给 AI</button>
          </div>
        </div>
      </li>`;
    })
    .join("");
  return `<p class="count"><span>${page.inspirations.length}</span> <span class="unit">条</span></p>
      <ul class="slips x-list">${cards}</ul>`;
}

function renderBili(page) {
  const cards = page.materials
    .map((entry) => {
      const prompt = String(entry.agent_prompt).replace(/\s+/g, " ").trim();
      return `<li class="slip x-card">
        <a class="frame" href="${esc(entry.url)}" target="_blank" rel="noopener noreferrer">
          <img src="${esc(href(`/${entry.image}`))}" alt="">
        </a>
        <div class="slip-body">
          <div class="x-head">
            <h2 class="x-no">${esc(entry.label)}</h2>
            <time datetime="${esc(entry.added)}">${esc(entry.added)}</time>
          </div>
          <p class="bili-title">${esc(entry.title)}</p>
          <p class="intro">${esc(entry.summary)}</p>
          <p class="x-author">${esc(entry.uploader)} <span>UID ${esc(entry.uid)}</span></p>
          <p class="bili-extra"><span>参考片段</span> ${esc(entry.clip)}</p>
          <p class="bili-extra"><span>用途</span> ${esc(entry.purpose)}</p>
          <div class="actions">
            <a class="btn btn-open" href="${esc(entry.url)}" target="_blank" rel="noopener noreferrer">去B站看<span class="sr">，在新标签页打开</span></a>
            <button type="button" class="btn btn-copy" data-prompt="${esc(prompt)}">复制给 AI</button>
          </div>
        </div>
      </li>`;
    })
    .join("");
  return `<p class="count"><span>${page.materials.length}</span> <span class="unit">条</span></p>
      <ul class="slips x-list">${cards}</ul>`;
}

function renderTiktok(page) {
  const cards = page.tiktok
    .map((entry) => {
      const prompt = String(entry.agent_prompt).replace(/\s+/g, " ").trim();
      const handle = entry.handle.replace(/^@/, "");
      return `<li class="slip x-card">
        <a class="frame" href="${esc(entry.url)}" target="_blank" rel="noopener noreferrer">
          <img src="${esc(href(`/${entry.image}`))}" alt="">
        </a>
        <div class="slip-body">
          <div class="x-head">
            <h2 class="x-no">${esc(entry.label)}</h2>
            <time datetime="${esc(entry.added)}">${esc(entry.added)}</time>
          </div>
          <p class="intro">${esc(entry.summary)}</p>
          <p class="x-author">${esc(entry.author)} <span>@${esc(handle)}</span></p>
          <p class="bili-extra"><span>用途</span> ${esc(entry.purpose)}</p>
          <div class="actions">
            <a class="btn btn-open" href="${esc(entry.url)}" target="_blank" rel="noopener noreferrer">去 TikTok 看<span class="sr">，在新标签页打开</span></a>
            <button type="button" class="btn btn-copy" data-prompt="${esc(prompt)}">复制给 AI</button>
          </div>
        </div>
      </li>`;
    })
    .join("");
  return `<p class="count"><span>${page.tiktok.length}</span> <span class="unit">条</span></p>
      <ul class="slips x-list">${cards}</ul>`;
}

function renderSlip(item, currentTag) {
  const prompt = String(item.agent_prompt || "").replace(/\s+/g, " ").trim();
  const search = [item.title, item.note, prompt, item.number, ...item.tags].join(" ").toLowerCase();
  const image = item.preview.startsWith("assets/") ? href(`/${item.preview}`) : item.preview;
  const tagsHtml = item.tags
    .map((tag) => {
      const current = tag === currentTag ? ' aria-current="page"' : "";
      return `<li><a class="tag" href="${esc(href(`/t/${encodeURIComponent(tag)}/`))}"${current}>${esc(tag)}</a></li>`;
    })
    .join("");
  return `<li class="slip" data-search="${esc(search)}">
    <a class="frame" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">
      <img src="${esc(image)}" alt="">
    </a>
    <div class="slip-body">
      <p class="slip-meta"><span class="idx">${esc(item.number)}</span><span class="slip-cat">${esc(item.categoryName)}</span><time datetime="${esc(item.added)}">${esc(item.added)}</time></p>
      <h2><a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.title)}<span class="sr">，在新标签页打开</span></a></h2>
      <p class="intro">${esc(item.note)}</p>
      <ul class="tags">${tagsHtml}</ul>
      <div class="actions">
        <a class="btn btn-open" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">打开仓库</a>
        <button type="button" class="btn btn-copy" data-prompt="${esc(prompt)}">复制给代理</button>
      </div>
    </div>
  </li>`;
}

function href(path) {
  return `${base}${path}`;
}

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function unique(text) {
  return [...new Set(text)].sort().join("");
}

async function writeFonts(text) {
  const fontsDir = join(dist, "assets/fonts");
  mkdirSync(fontsDir, { recursive: true });
  const jobs = [
    ["Fragment Mono", "400", "0123456789-", "fragment-mono-400.woff2"],
    ["Noto Sans SC", "400", text, "noto-sans-sc-400.woff2"],
    ["Noto Serif SC", "700", text, "noto-serif-sc-700.woff2"],
  ];
  for (const [family, weight, sample, name] of jobs) {
    const file = await cachedFont(family, weight, sample, name);
    copyFileSync(file, join(fontsDir, name));
    const size = statSync(file).size;
    console.log(`${name} ${(size / 1024).toFixed(0)} KB`);
  }
}

async function cachedFont(family, weight, sample, name) {
  const cacheDir = join(root, ".cache/fonts");
  mkdirSync(cacheDir, { recursive: true });
  const hash = createHash("sha256").update(`${family}|${weight}|${sample}`).digest("hex").slice(0, 20);
  const cached = join(cacheDir, `${name}.${hash}.woff2`);
  const floor = name.startsWith("noto-") ? 20_000 : 500;
  if (existsSync(cached) && statSync(cached).size > floor) return cached;

  const familyParam = family.replaceAll(" ", "+");
  const cssUrl = `https://fonts.googleapis.com/css2?family=${familyParam}:wght@${weight}&text=${encodeURIComponent(sample)}&display=swap`;
  if (cssUrl.length > 12000) throw new Error(`${family} 的字符太多，字体请求过长`);
  try {
    const cssResponse = await fetch(cssUrl, { headers: { "User-Agent": fontAgent } });
    if (!cssResponse.ok) throw new Error(`字体 CSS 失败 ${cssResponse.status} ${family}`);
    const css = await cssResponse.text();
    const urls = [...css.matchAll(/url\((https:[^)]+)\)/g)].map((match) => match[1]);
    if (!urls.length) throw new Error(`没有解析到 ${family} 的字体地址`);
    const bytes = urls.length === 1 ? await downloadFont(urls[0], family) : await mergeFontSlices(urls, sample, family);
    if (bytes.length < floor || bytes.length > 2_000_000) {
      throw new Error(`${family} 字体大小异常: ${bytes.length} 字节`);
    }
    writeFileSync(cached, bytes);
    return cached;
  } catch (error) {
    const fallback = join(root, "src/fonts", name);
    if (!existsSync(fallback) || statSync(fallback).size < floor) throw error;
    console.warn(`字体下载失败，改用仓库里的 ${name}：${error.message}`);
    return fallback;
  }
}

async function downloadFont(url, family) {
  const fontResponse = await fetch(url, { headers: { "User-Agent": fontAgent } });
  if (!fontResponse.ok) throw new Error(`字体文件失败 ${fontResponse.status} ${family}`);
  return Buffer.from(await fontResponse.arrayBuffer());
}

async function mergeFontSlices(urls, sample, family) {
  const dir = mkdtempSync(join(tmpdir(), "awesome-fonts-"));
  try {
    const files = [];
    for (const [index, url] of urls.entries()) {
      const file = join(dir, `${index}.woff2`);
      writeFileSync(file, await downloadFont(url, family));
      files.push(file);
    }
    const out = join(dir, "subset.woff2");
    const textFile = join(dir, "chars.txt");
    writeFileSync(textFile, sample);
    const result = spawnSync("python3", [join(root, "scripts/subset-fonts.py"), out, textFile, ...files], {
      encoding: "utf8",
    });
    if (result.status !== 0) {
      throw new Error(`${family} 字体切片合并失败：${(result.stderr || result.stdout || "").trim()}`);
    }
    return readFileSync(out);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
