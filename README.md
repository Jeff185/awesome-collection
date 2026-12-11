# 收藏册

工作台上的一本公开册子。这里按类收着有用的 GitHub 仓库、视频风格参考、AI agent skills，以及设计、三维和 Live2D 资料。

在线地址：[https://jeff185.github.io/awesome-collection/](https://jeff185.github.io/awesome-collection/)

站点是静态的，没有后端。条目都在 `data/` 里，改一个文件就能加一条。

## 分类

| id | 页面上的名字 | 放什么 |
| --- | --- | --- |
| `github` | GitHub 仓库 | 能克隆、能读源码的项目 |
| `video` | 视频风格参考 | 镜头、剪辑、片头 |
| `skills` | Skills | 给 AI agent 用的技能 |
| `design` | 设计 / 3D / Live2D 资源 | 造型、三维、Live2D |

分类本身在 [`data/categories.yaml`](data/categories.yaml)。要新增一类，在那里加一块，再让条目的 `category` 对上它的 `id`。

## 加一条

打开 [`data/items.yaml`](data/items.yaml)，复制任意一块，改成你的内容。只动这一个文件就够了。

```yaml
- id: example-tool
  title: 显示出来的名字
  url: https://example.com/the-real-page
  category: github
  tags:
    - 三维
  note: 用一两句简体中文写它实际是什么。
  added: 2026-12-11
  # preview: https://example.com/image.jpg   可省略
  # video: https://example.com/watch         可省略，主链接已是视频时不要重复
```

字段：

- `id`：英文短横线，全站唯一。
- `title`：卡片上的名字。
- `url`：真实的 https 链接。不要编。
- `category`：上面四个 id 之一，或你新加的分类。
- `tags`：筛选用的词，一到四个。
- `note`：简体中文短注，80 字以内，写它是什么，不写空话。
- `added`：收进册子的日期，`YYYY-MM-DD`。
- `preview`：可省略。预览图的 https 地址，或仓库里 `assets/` 开头的路径。
- `video`：可省略。单独的视频地址。

本地看效果：

```bash
npm install
BASE_PATH= npm run build
npx serve dist
```

发布到 GitHub Pages 时不要加 `BASE_PATH=`。工作流会用 `/awesome-collection`。

`npm test` 会检查数据并生成站点。`npm run check` 只检查 YAML，不下载字体。

## 发布

推到 `main` 之后，[`.github/workflows/pages.yml`](.github/workflows/pages.yml) 会构建 `dist/` 并部署到 GitHub Pages。Pages 的来源需要是 **GitHub Actions**（仓库 Settings → Pages → Build and deployment → Source）。

这个仓库刚建好，Actions 改不了这项设置。如果站点还打不开，需要仓库主人在设置里把 Source 选成 GitHub Actions，再把 `main` 上的工作流跑一遍。

## 许可

[MIT](LICENSE)
