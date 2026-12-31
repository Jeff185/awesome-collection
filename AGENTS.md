# 给 AI agent：如何往册子里加一条

册子只收 Jeff185 在 GitHub 上标过星的公开仓库。只改数据，不要改版式，除非用户明确要求改网站。

## 做这件事

1. 跑 `npm run stars`，看星标里有哪些还没写进 `data/items.yaml`。
2. 只加那些星标。读该仓库的 README，再写条目。不要编造仓库、图片、安装命令或评价。用户说正在标星、公开星标里暂时还没有时，给条目加上 `starring: true`。`npm run stars` 会把它留在册子里，不要删。
3. `preview` 必填。优先用仓库 README 里的真实产品图，或 GitHub 的 Open Graph 图 `https://opengraph.githubassets.com/1/owner/repo`。可以下载到 `assets/previews/`，在字段里写 `assets/previews/文件名`。
4. `note` 用简体中文，一两句，说明它实际是什么。它会显示在预览图下面。不要写星标数，不要写空话。
5. `agent_prompt` 用简体中文写成一段可直接粘贴的话，包含仓库地址、它做什么、适合用在什么时候、按 README 写明的安装或使用方式。
6. `category` 必须是 `data/categories.yaml` 里的 `id`。现有三类：`skills`、`video`、`character`。某一类空了就删掉那一类。只有星标里出现新的种类时才加分类。
7. `id` 用英文短横线，不和已有条目重复。`added` 用当天日期，格式 `YYYY-MM-DD`。
8. 跑 `npm run check`。它失败就按报错改 YAML，不要放宽校验。

## 加一条 X 灵感

1. 只在用户给出原帖地址时添加。打开帖子，确认作者和内容，不要编造截图或总结。
2. 在 `data/x-inspirations.yaml` 末尾加一块。`number` 用当前最大编号加 1，之后不要改这个数字。
3. 把画面存成 `assets/x/编号.jpg`（例如 `002.jpg`）。优先从帖子视频里截一帧能看清内容的画面，不要用空白或只有标题的帧。字段 `image` 写仓库内路径。
4. `summary` 用简体中文一句话。`agent_prompt` 写成可直接粘贴给 AI 的一段话，带上原帖地址和具体做法。
5. `added` 用当天日期。`handle` 不带 @。
6. 跑 `npm run check`。

## 加一条 B站素材

1. 只在用户给出视频地址和要参考的时间段时添加。不要从服务器去拉 B 站页面或视频；画面用用户已经放进仓库的文件。
2. 在 `data/bili-materials.yaml` 末尾加一块。`number` 用当前最大编号加 1，之后不要改这个数字。
3. `image` 写 `assets/bili/编号.jpg`。`url` 带上跳转时间，例如 `?t=17`。`clip` 写参考片段，`purpose` 写用途。
4. `summary` 用简体中文一句话。`agent_prompt` 写成可直接粘贴给 AI 的一段话，带上视频地址、时间段和画面结构。
5. `added` 用当天日期。`uid` 用投稿人的数字 UID。
6. 跑 `npm run check`。

## 加一条 TikTok 素材

1. 只在用户给出视频地址时添加。不要从服务器去拉 TikTok 页面或视频；画面用用户已经放进仓库的文件。
2. 在 `data/tiktok-materials.yaml` 末尾加一块。`number` 用当前最大编号加 1，之后不要改这个数字。
3. `image` 写 `assets/tiktok/编号.jpg`。`purpose` 写用途。
4. `summary` 用简体中文一句话。`agent_prompt` 写成可直接粘贴给 AI 的一段话，带上视频地址和画面做法。没有核实的下载地址不要编。
5. `added` 用当天日期。`handle` 不带 @。
6. 跑 `npm run check`。

## 不要做

- 不要把没有标星的仓库写进来，包括用户自己的仓库。
- 不要改 `src/site.css` 或 `scripts/build.mjs` 来迁就一条新记录。
- 不要提交 `dist/` 或 `node_modules/`。页面由 GitHub Actions 构建。
