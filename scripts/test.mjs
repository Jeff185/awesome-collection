import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

process.env.BASE_PATH ||= "/awesome-collection";
await import("./build.mjs");

const dist = join(import.meta.dirname, "..", "dist");
const base = process.env.BASE_PATH;
const index = readFileSync(join(dist, "index.html"), "utf8");
const github = readFileSync(join(dist, "github/index.html"), "utf8");
const skills = readFileSync(join(dist, "c/skills/index.html"), "utf8");
const css = readFileSync(join(dist, "assets/site.css"), "utf8");

const titles = [
  "Taste Skill",
  "sprite-gen",
  "pixelfx",
  "Recordly",
  "VoiceStudio",
  "video-talkcraft",
  "video-shotcraft",
  "auto-motion",
  "Ian Xiaohei Illustrations",
  "vibe-motion skills",
  "image-to-live2d",
  "cyber-goddess",
  "GPT-SoVITS",
];
const removed = [
  "Godot Engine",
  "Three.js",
  "Hallmark",
  "Art of the Title",
  "ShotDeck",
  "Charakuru",
  "Pisper",
  "FrameRonin",
  "See-through",
  "Developer Roadmap",
  "TeleChat",
];

const failures = [];
const expect = (ok, message) => {
  if (!ok) failures.push(message);
};

expect(index.includes('lang="zh-Hans"'), "页面语言应为简体中文");
expect(index.includes("标过星的仓库"), "首页应写明标过星的仓库");
expect(index.includes(`${base}/assets/site.css`), "样式路径应带上 Pages 前缀");
expect(index.includes('class="switch"'), "首页缺少板块开关");
expect(index.includes("GitHub 仓库"), "首页缺少 GitHub 仓库入口");
expect(index.includes("X 灵感"), "首页缺少 X 灵感入口");
expect(index.includes(`class="n">${titles.length}`), "开关上应有仓库条数");
expect(index.includes('class="gates"'), "首页应并列出两块入口");
expect(index.includes('class="strip '), "入口应带预览图条");
expect(index.includes(`${base}/github/`), "首页应链到仓库板块");
expect(github.includes("复制给代理"), "缺少复制给代理的按钮");
expect(github.includes("打开仓库"), "缺少打开仓库的按钮");
expect(github.includes("data-prompt="), "复制按钮没有带上提示词");
expect(github.includes('id="q"'), "仓库页缺少搜索");
for (const title of titles) expect(github.includes(title), `仓库页缺少 ${title}`);
for (const title of removed) {
  expect(!index.includes(title), `不应再收录 ${title}`);
  expect(!github.includes(title), `不应再收录 ${title}`);
}
expect((github.match(/class="frame"/g) || []).length === titles.length, "每条都要有预览图");
expect(skills.includes("Taste Skill") && !skills.includes("Recordly"), "Skills 分类页串了别的分类");
expect(skills.includes(`${base}/github/`), "分类页的全部应回到仓库板块");
expect(skills.includes('class="switch"'), "分类页缺少板块开关");
expect(existsSync(join(dist, "c/video/index.html")), "缺少视频分类页");
expect(existsSync(join(dist, "c/character/index.html")), "缺少角色分类页");
expect(!existsSync(join(dist, "c/tools/index.html")), "空掉的开发工具分类页还应删掉");
expect(!index.includes("开发工具") && !github.includes("开发工具"), "空分类不应再出现在导航");
expect(!existsSync(join(dist, "c/github/index.html")), "旧的 GitHub 分类页还应删掉");
expect(existsSync(join(dist, "assets/previews/taste-skill.png")), "预览图没有复制进站点");
expect(existsSync(join(dist, "assets/previews/cyber-goddess.png")), "cyber-goddess 预览图没有复制进站点");
expect(github.includes("https://github.com/bestwishes-cc/cyber-goddess"), "仓库页缺少 cyber-goddess");
expect(skills.includes("cyber-goddess"), "Skills 分类页缺少 cyber-goddess");
expect(existsSync(join(dist, "assets/previews/gpt-sovits.png")), "GPT-SoVITS 预览图没有复制进站点");
expect(github.includes("https://github.com/bilibili/GPT-SoVITS"), "仓库页缺少 GPT-SoVITS");
const video = readFileSync(join(dist, "c/video/index.html"), "utf8");
expect(video.includes("GPT-SoVITS") && !video.includes("cyber-goddess"), "视频分类页串了别的分类");
const xpage = readFileSync(join(dist, "x/index.html"), "utf8");
expect(index.includes(`${base}/x/`), "首页应能进入 X 灵感");
expect(xpage.includes('class="switch"'), "X 灵感页缺少板块开关");
expect(!index.includes("mast-rule") && !github.includes("mast-rule") && !xpage.includes("mast-rule"), "大标题下的双线还应去掉");
expect(index.includes("<span>GitHub 仓库</span><span class=\"n\">13</span>"), "首页开关上的仓库条数应为 13");
expect(index.includes("<span>X 灵感</span><span class=\"n\">10</span>"), "首页开关上的 X 灵感条数应为 10");
expect(index.includes("<span>B站素材</span><span class=\"n\">1</span>"), "首页开关上的 B站素材条数应为 1");
expect(index.includes("<span>TikTok 素材</span><span class=\"n\">2</span>"), "首页开关上的 TikTok 素材条数应为 2");
expect(index.includes(`${base}/bili/`), "首页应能进入 B站素材");
expect(index.includes(`${base}/tiktok/`), "首页应能进入 TikTok 素材");
expect(index.includes("No.010"), "最近收进应出现第十条");
expect(index.includes("No.009"), "最近收进应出现第九条");
expect(index.includes("BV1Qs1rzKEr7"), "最近收进应出现 B站素材");
expect(xpage.includes("No.001"), "X 灵感缺少编号");
expect(xpage.includes("No.002"), "X 灵感缺少第二条");
expect(xpage.includes("No.003"), "X 灵感缺少第三条");
expect(xpage.includes("No.004"), "X 灵感缺少第四条");
expect(xpage.includes("No.005"), "X 灵感缺少第五条");
expect(xpage.includes("No.006"), "X 灵感缺少第六条");
expect(xpage.includes("No.007"), "X 灵感缺少第七条");
expect(xpage.includes("No.008"), "X 灵感缺少第八条");
expect(xpage.includes("No.009"), "X 灵感缺少第九条");
expect(xpage.includes("No.010"), "X 灵感缺少第十条");
expect(xpage.indexOf("No.010") < xpage.indexOf("No.009") && xpage.indexOf("No.009") < xpage.indexOf("No.008") && xpage.indexOf("No.008") < xpage.indexOf("No.007") && xpage.indexOf("No.007") < xpage.indexOf("No.006") && xpage.indexOf("No.006") < xpage.indexOf("No.005") && xpage.indexOf("No.005") < xpage.indexOf("No.004") && xpage.indexOf("No.004") < xpage.indexOf("No.003"), "较新的日期应排在前面");
expect(xpage.indexOf("No.003") < xpage.indexOf("No.002") && xpage.indexOf("No.002") < xpage.indexOf("No.001"), "同一天的新编号应排在前面");
expect(xpage.includes("https://x.com/makeryinc/status/2131618364045074517"), "第四条缺少原帖");
expect(xpage.includes("@makeryinc"), "第四条缺少作者");
expect(existsSync(join(dist, "assets/x/004.jpg")), "第四条图片没有复制进站点");
expect(xpage.includes("https://x.com/manaimovie/status/2133180966571258316"), "第五条缺少原帖");
expect(xpage.includes("@manaimovie"), "第五条缺少作者");
expect(existsSync(join(dist, "assets/x/005.jpg")), "第五条图片没有复制进站点");
expect(xpage.includes("https://x.com/andrew_dizenzo/status/2137587868176711928"), "第六条缺少原帖");
expect(xpage.includes("@andrew_dizenzo"), "第六条缺少作者");
expect(xpage.includes("用 Opus 5.6 纯写代码"), "第六条缺少中文简介");
expect(existsSync(join(dist, "assets/x/006.jpg")), "第六条图片没有复制进站点");
expect(xpage.includes("https://x.com/Linwzot/status/2137420785744490905"), "第七条缺少原帖");
expect(xpage.includes("@Linwzot"), "第七条缺少作者");
expect(xpage.includes("开源项目 muse-talk"), "第七条缺少中文简介");
expect(xpage.includes("https://github.com/nyosegawa/muse-talk"), "第七条提示词缺少仓库地址");
expect(existsSync(join(dist, "assets/x/007.jpg")), "第七条图片没有复制进站点");
expect(xpage.includes("https://x.com/TRTRGames00/status/2138132397887819925"), "第八条缺少原帖");
expect(xpage.includes("@TRTRGames00"), "第八条缺少作者");
expect(xpage.includes("独立 roguelike"), "第八条缺少中文简介");
expect(existsSync(join(dist, "assets/x/008.jpg")), "第八条图片没有复制进站点");
expect(xpage.includes("https://x.com/Msuki110_zeta/status/2138314047997251929"), "第九条缺少原帖");
expect(xpage.includes("@Msuki110_zeta"), "第九条缺少作者");
expect(xpage.includes("作者把 Muse 陪伴角色做成 Live2D"), "第九条缺少中文简介");
expect(existsSync(join(dist, "assets/x/009.jpg")), "第九条图片没有复制进站点");
expect(xpage.includes("https://x.com/AnasAbdin/status/2138369364730454220"), "第十条缺少原帖");
expect(xpage.includes("@AnasAbdin"), "第十条缺少作者");
expect(xpage.includes("像素画师 AnasAbdin"), "第十条缺少中文简介");
expect(existsSync(join(dist, "assets/x/010.jpg")), "第十条图片没有复制进站点");
expect(xpage.includes("https://x.com/HeyLittleKhanaX/status/2131499554302509372"), "第三条缺少原帖");
expect(xpage.includes("@HeyLittleKhanaX"), "第三条缺少作者");
expect(existsSync(join(dist, "assets/x/003.jpg")), "第三条图片没有复制进站点");
expect(xpage.includes("https://x.com/Eris_Create_Lab/status/2131225609489793165"), "第二条缺少原帖");
expect(existsSync(join(dist, "assets/x/002.jpg")), "第二条图片没有复制进站点");
expect(xpage.includes("去原帖"), "X 灵感缺少去原帖");
expect(xpage.includes("复制给 AI"), "X 灵感缺少复制给 AI");
expect(xpage.includes("@videoai_otaku"), "X 灵感缺少作者");
expect(xpage.includes("https://x.com/videoai_otaku/status/2131223916412547076"), "X 灵感缺少原帖");
expect(xpage.includes(`${base}/assets/x/001.jpg`), "X 灵感图片路径不对");
expect(existsSync(join(dist, "assets/x/001.jpg")), "X 灵感图片没有复制进站点");
expect(xpage.includes("仓库"), "X 灵感页应能回到仓库板块");
expect(xpage.includes("B站素材"), "X 灵感页应能进入 B站素材");
const bili = readFileSync(join(dist, "bili/index.html"), "utf8");
expect(bili.includes('class="switch"'), "B站素材页缺少板块开关");
expect(bili.includes("No.001"), "B站素材缺少编号");
expect(bili.includes("https://www.bilibili.com/video/BV1Qs1rzKEr7/?t=17"), "B站链接应跳到 17 秒");
expect(bili.includes("去B站看"), "B站素材缺少去B站看");
expect(bili.includes("复制给 AI"), "B站素材缺少复制给 AI");
expect(bili.includes("参考片段"), "B站素材缺少参考片段");
expect(bili.includes("0:17–0:22"), "B站素材缺少时间范围");
expect(bili.includes("用途"), "B站素材缺少用途");
expect(bili.includes("NexusSeven"), "B站素材缺少投稿人");
expect(bili.includes(`${base}/assets/bili/001.jpg`), "B站素材图片路径不对");
expect(existsSync(join(dist, "assets/bili/001.jpg")), "B站素材图片没有复制进站点");
expect(github.includes("B站素材"), "仓库页应能进入 B站素材");
expect(github.includes("TikTok 素材"), "仓库页应能进入 TikTok 素材");
const tiktok = readFileSync(join(dist, "tiktok/index.html"), "utf8");
expect(tiktok.includes('class="switch"'), "TikTok 素材页缺少板块开关");
expect(tiktok.includes("No.001"), "TikTok 素材缺少编号");
expect(tiktok.includes("No.002"), "TikTok 素材缺少第二条");
expect(tiktok.indexOf("No.002") < tiktok.indexOf("No.001"), "同一天的新编号应排在前面");
expect(tiktok.includes("https://www.tiktok.com/@setermd/video/7704845355585686790"), "第一条缺少原视频");
expect(tiktok.includes("https://www.tiktok.com/@lokio289/video/7705906339779726623"), "第二条缺少原视频");
expect(tiktok.includes("去 TikTok 看"), "TikTok 素材缺少去 TikTok 看");
expect(tiktok.includes("复制给 AI"), "TikTok 素材缺少复制给 AI");
expect(tiktok.includes("用途"), "TikTok 素材缺少用途");
expect(tiktok.includes("@setermd"), "第一条缺少作者");
expect(tiktok.includes("@lokio289"), "第二条缺少作者");
expect(tiktok.includes(`${base}/assets/tiktok/001.jpg`), "TikTok 素材图片路径不对");
expect(existsSync(join(dist, "assets/tiktok/001.jpg")), "TikTok 第一条图片没有复制进站点");
expect(existsSync(join(dist, "assets/tiktok/002.jpg")), "TikTok 第二条图片没有复制进站点");
expect(tiktok.includes("/sfx-designer") && !tiktok.includes("sfx-designer.com"), "TikTok 提示词应写技能名，且不编造下载地址");
expect(!/\b(Inter|Roboto|linear-gradient|radial-gradient)\b/i.test(css), "CSS 里不该出现被禁的字体或渐变");

for (const name of ["fragment-mono-400.woff2", "noto-sans-sc-400.woff2", "noto-serif-sc-700.woff2"]) {
  const file = join(dist, "assets/fonts", name);
  expect(existsSync(file), `缺少字体 ${name}`);
  if (existsSync(file)) {
    const size = statSync(file).size;
    const floor = name.startsWith("noto-") ? 20_000 : 500;
    expect(size > floor && size < 2_000_000, `${name} 大小异常 ${size}`);
  }
}

if (failures.length) {
  console.error(failures.map((line) => `- ${line}`).join("\n"));
  process.exit(1);
}
console.log("测试通过。");
