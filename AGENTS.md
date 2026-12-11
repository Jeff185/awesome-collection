# 给 AI agent：如何往册子里加一条

册子只收 Jeff185 在 GitHub 上标过星的公开仓库。只改数据，不要改版式，除非用户明确要求改网站。

## 做这件事

1. 跑 `npm run stars`，看星标里有哪些还没写进 `data/items.yaml`。
2. 只加那些星标。读该仓库的 README，再写条目。不要编造仓库、图片、安装命令或评价。
3. `preview` 必填。优先用仓库 README 里的真实产品图，或 GitHub 的 Open Graph 图 `https://opengraph.githubassets.com/1/owner/repo`。可以下载到 `assets/previews/`，在字段里写 `assets/previews/文件名`。
4. `note` 用简体中文，一两句，说明它实际是什么。它会显示在预览图下面。不要写星标数，不要写空话。
5. `agent_prompt` 用简体中文写成一段可直接粘贴的话，包含仓库地址、它做什么、适合用在什么时候、按 README 写明的安装或使用方式。
6. `category` 必须是 `data/categories.yaml` 里的 `id`。现有四类：`skills`、`video`、`character`、`tools`。某一类空了就删掉那一类。只有星标里出现新的种类时才加分类。
7. `id` 用英文短横线，不和已有条目重复。`added` 用当天日期，格式 `YYYY-MM-DD`。
8. 跑 `npm run check`。它失败就按报错改 YAML，不要放宽校验。

## 不要做

- 不要把没有标星的仓库写进来，包括用户自己的仓库。
- 不要改 `src/site.css` 或 `scripts/build.mjs` 来迁就一条新记录。
- 不要提交 `dist/` 或 `node_modules/`。页面由 GitHub Actions 构建。
