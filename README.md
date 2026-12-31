# 收藏册

四块内容：一块是 [Jeff185](https://github.com/Jeff185) 在 GitHub 上标过星的公开仓库，一块是从 X 上收来的灵感，一块是从 B 站收来的参考画面，一块是从 TikTok 收来的参考画面。每条都有真实图片、一句中文介绍，以及一段可以复制给自己的 AI 的说明。

在线地址：[https://jeff185.github.io/awesome-collection/](https://jeff185.github.io/awesome-collection/)

站点是静态的，没有后端。条目都在 `data/` 里，改一个文件就能加一条。

首页并排四块入口。每一页顶上的开关都能在「GitHub 仓库」「X 灵感」「B站素材」和「TikTok 素材」之间换，并标着条数。仓库列表在 `/github/`。

## X 灵感

帖子写在 [`data/x-inspirations.yaml`](data/x-inspirations.yaml)。新的一条加在文件末尾，`number` 用下一个整数，写上之后不要改。页面按加入日期从新到旧排，编号仍是当时的编号。

截图放在 `assets/x/`，例如 `assets/x/002.jpg`，字段里写这个路径，不要用外链。

```yaml
- number: 2
  url: https://x.com/someone/status/123
  author: 显示名
  handle: someone
  added: 2026-12-11
  image: assets/x/002.jpg
  summary: 一句话，写这条帖子实际在说什么。
  agent_prompt: "参考灵感：@someone 的帖子 https://x.com/someone/status/123 。要点写给代理，让它以后能按这个做法干活。"
```

## B站素材

视频写在 [`data/bili-materials.yaml`](data/bili-materials.yaml)。新的一条加在文件末尾，`number` 用下一个整数，写上之后不要改。`url` 带上要跳到的时间，例如 `?t=17`。

截图放在 `assets/bili/`，例如 `assets/bili/001.jpg`，字段里写这个路径，不要用外链。

```yaml
- number: 1
  url: https://www.bilibili.com/video/BVxxxxxxxxxx/?t=17
  title: 视频标题
  uploader: 投稿人
  uid: "123456"
  added: 2026-12-12
  image: assets/bili/001.jpg
  clip: 0:17–0:22
  purpose: 这段拿来参考什么。
  summary: 一句话，写画面里实际有什么。
  agent_prompt: "参考素材：B站投稿人的视频 https://www.bilibili.com/video/BVxxxxxxxxxx/?t=17 。要点写给代理。"
```

## TikTok 素材

视频写在 [`data/tiktok-materials.yaml`](data/tiktok-materials.yaml)。新的一条加在文件末尾，`number` 用下一个整数，写上之后不要改。

截图放在 `assets/tiktok/`，例如 `assets/tiktok/001.jpg`，字段里写这个路径，不要用外链。TikTok 会拦住服务器下载，画面用已经放进仓库的文件。

```yaml
- number: 1
  url: https://www.tiktok.com/@someone/video/123
  author: 显示名
  handle: someone
  added: 2026-12-30
  image: assets/tiktok/001.jpg
  purpose: 这段拿来参考什么。
  summary: 一句话，写画面里实际有什么。
  agent_prompt: "参考素材：TikTok 作者的视频 https://www.tiktok.com/@someone/video/123 。要点写给代理。"
```

## 分类

| id | 页面上的名字 | 放什么 |
| --- | --- | --- |
| `skills` | Skills | 装进编程代理里用的技能 |
| `video` | 视频与声音 | 录屏、配音、用代理做片子 |
| `character` | 角色与像素 | 序列帧、图集、像素画面 |

分类本身在 [`data/categories.yaml`](data/categories.yaml)。要新增一类，在那里加一块，再让条目的 `category` 对上它的 `id`。

## 加一条

先看星标和册子的差集：

```bash
npm run stars
```

它读取 `https://api.github.com/users/Jeff185/starred`。有新星标时，读完那个仓库的 README，再往 [`data/items.yaml`](data/items.yaml) 里加一块。

```yaml
- id: example-repo
  title: 显示出来的名字
  url: https://github.com/owner/repo
  category: skills
  tags:
    - Agent
  note: 用一两句简体中文写它实际是什么。这段会出现在预览图下面。
  preview: assets/previews/example-repo.png
  added: 2026-12-11
  agent_prompt: "请参考这个仓库 https://github.com/owner/repo 。它是做什么的，适合用在什么时候，以及怎么安装或使用。按 README 写，不要编。"
```

字段：

- `id`：英文短横线，全站唯一。
- `title`：卡片上的名字。
- `url`：真实的 https 链接。不要编。
- `category`：上面四个 id 之一，或你新加的分类。
- `tags`：筛选用的词，一到四个。
- `note`：简体中文短介绍，80 字以内，显示在预览图下面。
- `added`：收进册子的日期，`YYYY-MM-DD`。
- `preview`：必填。仓库里 `assets/previews/` 的图，或该仓库真实的 https 预览图，例如 `https://opengraph.githubassets.com/1/owner/repo`。不要编造图片。
- `agent_prompt`：必填。一段可以直接粘贴给自己的 AI 代理的话，写清地址、它做什么、适合什么、怎么安装或使用。内容要和该仓库 README 一致。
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
