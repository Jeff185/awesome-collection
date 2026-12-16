import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const user = process.env.GITHUB_USER || "Jeff185";

const starred = await fetchAll(`https://api.github.com/users/${user}/starred?per_page=100`);
const items = yaml.load(readFileSync(join(root, "data/items.yaml"), "utf8")) || [];
const known = new Set(
  items
    .map((item) => String(item.url || "").replace(/\/$/, "").toLowerCase())
    .filter(Boolean),
);

const missing = starred.filter((repo) => !known.has(repo.html_url.replace(/\/$/, "").toLowerCase()));
const starredUrls = new Set(starred.map((repo) => repo.html_url.replace(/\/$/, "").toLowerCase()));
const extra = items.filter(
  (item) => item.url && !item.starring && !starredUrls.has(String(item.url).replace(/\/$/, "").toLowerCase()),
);
const pending = items.filter(
  (item) => item.starring && item.url && !starredUrls.has(String(item.url).replace(/\/$/, "").toLowerCase()),
);

console.log(`${user} 的公开星标 ${starred.length} 个，册子里 ${items.length} 条。`);
if (missing.length === 0) {
  console.log("星标都已经写进 data/items.yaml。");
} else {
  console.log(`还有 ${missing.length} 个星标没写进册子：`);
  for (const repo of missing) {
    console.log(`- ${repo.full_name}`);
    console.log(`  url: ${repo.html_url}`);
    console.log(`  preview: https://opengraph.githubassets.com/1/${repo.full_name}`);
    if (repo.description) console.log(`  简介: ${repo.description}`);
  }
  console.log("读完该仓库 README 再补 note、category、tags 和 agent_prompt，不要只贴上面的简介。");
}
if (pending.length) {
  console.log(`有 ${pending.length} 条用户正在标星，先留在册子里：`);
  for (const item of pending) console.log(`- ${item.id} ${item.url}`);
}
if (extra.length) {
  console.log(`册子里有 ${extra.length} 条已经不在星标中：`);
  for (const item of extra) console.log(`- ${item.id} ${item.url}`);
}

async function fetchAll(firstUrl) {
  const repos = [];
  let url = firstUrl;
  while (url) {
    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "awesome-collection-sync-stars",
      },
    });
    if (!response.ok) {
      throw new Error(`读取星标失败 ${response.status} ${url}`);
    }
    repos.push(...(await response.json()));
    url = nextLink(response.headers.get("link"));
  }
  return repos;
}

function nextLink(header) {
  if (!header) return "";
  for (const part of header.split(",")) {
    const match = part.match(/<([^>]+)>;\s*rel="next"/);
    if (match) return match[1];
  }
  return "";
}
