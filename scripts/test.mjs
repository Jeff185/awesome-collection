import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

process.env.BASE_PATH ||= "/awesome-collection";
await import("./build.mjs");

const dist = join(import.meta.dirname, "..", "dist");
const base = process.env.BASE_PATH;
const index = readFileSync(join(dist, "index.html"), "utf8");
const skills = readFileSync(join(dist, "c/skills/index.html"), "utf8");
const css = readFileSync(join(dist, "assets/site.css"), "utf8");

const titles = [
  "Taste Skill",
  "Charakuru",
  "sprite-gen",
  "Pisper",
  "pixelfx",
  "Recordly",
  "VoiceStudio",
  "video-talkcraft",
  "FrameRonin",
  "video-shotcraft",
  "auto-motion",
  "See-through",
  "Ian Xiaohei Illustrations",
  "vibe-motion skills",
  "Developer Roadmap",
  "TeleChat",
];
const removed = ["Godot Engine", "Three.js", "Hallmark", "Art of the Title", "ShotDeck"];

const failures = [];
const expect = (ok, message) => {
  if (!ok) failures.push(message);
};

expect(index.includes('lang="zh-Hans"'), "页面语言应为简体中文");
expect(index.includes("标过星的仓库"), "首页标题缺失");
expect(index.includes(`${base}/assets/site.css`), "样式路径应带上 Pages 前缀");
expect(index.includes("复制给代理"), "缺少复制给代理的按钮");
expect(index.includes("打开仓库"), "缺少打开仓库的按钮");
expect(index.includes("data-prompt="), "复制按钮没有带上提示词");
for (const title of titles) expect(index.includes(title), `首页缺少 ${title}`);
for (const title of removed) expect(!index.includes(title), `不应再收录 ${title}`);
expect((index.match(/class="frame"/g) || []).length === titles.length, "每条都要有预览图");
expect(skills.includes("Taste Skill") && !skills.includes("Recordly"), "Skills 分类页串了别的分类");
expect(existsSync(join(dist, "c/video/index.html")), "缺少视频分类页");
expect(existsSync(join(dist, "c/character/index.html")), "缺少角色分类页");
expect(existsSync(join(dist, "c/tools/index.html")), "缺少开发工具分类页");
expect(!existsSync(join(dist, "c/github/index.html")), "旧的 GitHub 分类页还应删掉");
expect(existsSync(join(dist, "assets/previews/taste-skill.png")), "预览图没有复制进站点");
expect(!/\b(Inter|Roboto|linear-gradient|radial-gradient)\b/i.test(css), "CSS 里不该出现被禁的字体或渐变");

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
