import { readFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

process.env.BASE_PATH ||= "/awesome-collection";
await import("./build.mjs");

const dist = join(import.meta.dirname, "..", "dist");
const base = process.env.BASE_PATH;
const index = readFileSync(join(dist, "index.html"), "utf8");
const github = readFileSync(join(dist, "c/github/index.html"), "utf8");
const design = readFileSync(join(dist, "t/设计/index.html"), "utf8");
const css = readFileSync(join(dist, "assets/site.css"), "utf8");

const titles = [
  "Godot Engine",
  "Three.js",
  "Remotion",
  "Art of the Title",
  "Every Frame a Painting",
  "ShotDeck",
  "Taste Skill",
  "Hallmark",
  "Anthropic Skills",
  "create-game-dialogue",
  "pixi-live2d-display",
  "Cubism Web Samples",
  "Blender",
  "character-ip-studio",
];

const failures = [];
const expect = (ok, message) => {
  if (!ok) failures.push(message);
};

expect(css.startsWith("/* hallmark:"), "CSS 应以 Hallmark 印记开头");
expect(!/\b(Inter|Roboto|purple|violet|linear-gradient|radial-gradient)\b/i.test(css), "CSS 里不该出现被禁的字体或紫渐变");
expect(index.includes('lang="zh-Hans"'), "页面语言应为简体中文");
expect(index.includes("工作台上的册子"), "首页标题缺失");
for (const title of titles) expect(index.includes(title), `首页缺少 ${title}`);
expect(index.includes(`${base}/assets/site.css`), "样式路径应带上 Pages 前缀");
const blender = index.match(/data-search="(blender[^"]*)"/);
expect(blender && !blender[1].includes("live2d"), "分类名里的 Live2D 不应让 Blender 被搜到");
const pixi = index.match(/data-search="(pixi-live2d-display[^"]*)"/);
expect(pixi && pixi[1].includes("live2d"), "Live2D 插件应能被标题和备注搜到");
expect(index.includes("https://github.com/Leonxlnx/taste-skill"), "应链到 taste-skill");
expect(index.includes("https://github.com/Nutlope/hallmark"), "应链到 hallmark");
expect(github.includes("Godot Engine") && !github.includes("Taste Skill"), "仓库分类页串了别的分类");
expect(design.includes("Taste Skill") && design.includes("Hallmark") && !design.includes("Godot Engine"), "设计标签页内容不对");
expect(existsSync(join(dist, "c/video/index.html")), "缺少视频分类页");
expect(existsSync(join(dist, "c/skills/index.html")), "缺少 Skills 分类页");
expect(existsSync(join(dist, "c/design/index.html")), "缺少设计分类页");
expect(existsSync(join(dist, "404.html")), "缺少 404");

for (const name of ["fragment-mono-400.woff2", "noto-sans-sc-400.woff2", "noto-serif-sc-700.woff2"]) {
  const file = join(dist, "assets/fonts", name);
  expect(existsSync(file), `缺少字体 ${name}`);
  if (existsSync(file)) {
    const size = statSync(file).size;
    expect(size > 500 && size < 2_000_000, `${name} 大小异常 ${size}`);
  }
}

if (failures.length) {
  console.error(failures.map((line) => `- ${line}`).join("\n"));
  process.exit(1);
}
console.log("测试通过。");
