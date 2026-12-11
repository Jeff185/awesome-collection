# 给 AI agent：如何往册子里加一条

只改数据，不要改版式，除非用户明确要求改网站。

## 做这件事

1. 打开 `data/items.yaml`，在文件末尾按现有格式加一块。
2. 确认链接真实存在。打不开的地址不要写。不要编造仓库、视频、预览图或评价。
3. `note` 用简体中文，一两句，说明它实际是什么。不要写「赋能」「一站式」「探索」这类空话，不要写星标数。
4. `category` 必须是 `data/categories.yaml` 里的 `id`。现有四类：`github`、`video`、`skills`、`design`。只有用户明确要新类时才改分类文件。
5. `id` 用英文短横线，不和已有条目重复。`added` 用当天日期，格式 `YYYY-MM-DD`。
6. `tags` 复用册子里已有的词；确实需要新词再加。
7. 主链接已经是视频时，不要再填同一个 `video`。没有真实预览图就省略 `preview`。
8. 跑 `npm run check`。它失败就按报错改 YAML，不要放宽校验。

## 不要做

- 不要改 `src/site.css`、`scripts/build.mjs` 或导航文案来迁就一条新记录。
- 不要把私人仓库写进来。这个站点是公开的，链接必须公开可打开。
- 不要提交 `dist/` 或 `node_modules/`。页面由 GitHub Actions 构建。
