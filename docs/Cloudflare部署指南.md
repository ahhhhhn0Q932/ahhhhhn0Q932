# Cloudflare Pages 部署指南

> 目的：把本网站托管到 Cloudflare Pages，获得全球 CDN、无限带宽、自定义缓存头（`public/_headers`），解决 GitHub Pages 固定 `max-age=600` 的缓存限制。

## 为什么选 Cloudflare Pages

| 对比项 | GitHub Pages | Cloudflare Pages |
| --- | --- | --- |
| 缓存策略 | 固定 `Cache-Control: max-age=600`，无法自定义 | 可用 `public/_headers` 自定义长缓存 / immutable |
| CDN 节点 | 全球但国内访问常不稳 | 全球 300+ 节点，国内相对更稳 |
| 带宽 | 有软限制 | 免费套餐不限带宽 |
| 自定义域名 | 支持 | 支持，且免费 SSL |
| 自动化 | GitHub Actions | 连 Git 自动构建，PR 也有预览地址 |

## 代码已做的适配（无需手动配 SITE_BASE）

- `astro.config.mjs` 和 `scripts/sync-assets.mjs` 会自动识别 Cloudflare Pages 构建环境（环境变量 `CF_PAGES=1`），此时 `base` 自动用 `/`（根路径）。
- GitHub Pages 构建时没有 `CF_PAGES`，继续沿用 `/ahhhhhn0Q932` 前缀，互不影响。
- `public/_headers` 已写好缓存规则：
  - `/*` → `max-age=0, must-revalidate`（HTML 每次回源校验）
  - `/_astro/*` → 一年 immutable
  - `/music/*` → 7 天，`/photos/*` → 30 天，`/katex/*` → 一年
- `public/_redirects` 已写好：旧地址 `/ahhhhhn0Q932/*` 访问会自动 301 跳转到根路径对应页面。
- `wrangler.toml` 为可选项（dash 网页连 Git 部署不需要）。

## 一、首次部署（网页操作，约 5 分钟）

### 1. 注册并连接 Git
1. 打开 [dash.cloudflare.com](https://dash.cloudflare.com) 登录/注册免费账号。
2. 左侧菜单 **Workers & Pages** → **Create** → 选 **Pages** 标签 → **Connect to Git**。
3. 点 **Connect GitHub** → 授权。只给本仓库权限即可：选 **Only select repositories** → 勾 `ahhhhhn0Q932/ahhhhhn0Q932` → 保存。
4. 选仓库 → **Begin setup**。

### 2. 填写构建设置

| 设置项 | 值 |
| --- | --- |
| Project name | 如 `ahhhhhn-site`（决定 `ahhhhhn-site.pages.dev`） |
| Production branch | `main` |
| Framework preset | **Astro**（若无此选项选 None） |
| Build command | `pnpm install --frozen-lockfile && pnpm build` |
| Build output directory | `dist` |

**环境变量（Environment variables）**：只需加一个
- `NODE_VERSION` = `22`

> 不需要配 `SITE_BASE`：构建环境里 Cloudflare 会注入 `CF_PAGES=1`，代码自动切根路径。
> 可选配 `SITE_URL`（绑定自定义域名后再设）控制 canonical/og:url/sitemap 里的站点地址。

点 **Save and Deploy**，等 1–3 分钟构建完成（日志里能看到 `sync-assets` 与 `astro build`）。

### 3. 验证
- 访问 `https://ahhhhhn-site.pages.dev`（根路径，**没有** `/ahhhhhn0Q932/` 这一段）。
- 检查首页、作品栏、精选图片、文章、音乐播放器（尤其封面和歌词是否加载）、资料库 PDF。
- 旧链接 `https://ahhhhhn-site.pages.dev/ahhhhhn0Q932/xxx` 应自动 301 到对应页面。

### 4. 之后每次改动
- `git push` 到 `main` → Cloudflare 自动重建上线。
- 其它分支 / PR 会生成独立预览地址，可在无影响的情况下先看效果。

## 二、绑定自定义域名（可选）

1. Pages 项目 → **Custom domains** → **Set up a custom domain** → 填域名。
2. 按提示加 **CNAME** 指向 `ahhhhhn-site.pages.dev`（域名也在 Cloudflare DNS 里会自动加）。
3. 回到项目 **Settings → Variables and Secrets**，把 `SITE_URL` 设为 `https://你的域名` 并重新部署，让 canonical 与 sitemap 指向新域名。

## 三、验证缓存头是否生效（部署后）

```bash
curl -sI https://ahhhhhn-site.pages.dev/_astro/xxx.js | grep -i cache-control   # 应含 max-age=31536000, immutable
curl -sI https://ahhhhhn-site.pages.dev/ | grep -i cache-control                # 应为 max-age=0, must-revalidate
curl -sI https://ahhhhhn-site.pages.dev/music/covers/xxx.jpg | grep -i cache-control  # max-age=604800
```

（`_astro/` 下的哈希文件名可用浏览器打开首页后查看源码确认。）

## 四、双线并行与下线 GitHub Pages

- Cloudflare Pages 上线后，GitHub Pages 的 workflow（`.github/workflows/deploy.yml`）可以继续保留作为备份，也可以去仓库 **Settings → Pages** 把它停用。
- 如果只想保留一套，停用 GitHub Pages 后 `.github/workflows/deploy.yml` 可以删除或加入 `if` 条件。
- 目前两套环境的链接前缀不同（GitHub 是 `/ahhhhhn0Q932/`，Cloudflare 是根路径），代码里已自动适配，无需改代码。

## 五、常见问题

| 现象 | 原因与解决 |
| --- | --- |
| 页面能开但 CSS/图片 404 | 构建环境没识别成根路径 → 确认 Cloudflare 的构建环境变量里没有手动设错的 `SITE_BASE`；或检查 Astro 版本是否最新（需能读取 `CF_PAGES`） |
| 构建失败提示找不到 pnpm | 在环境变量里加 `NODE_VERSION=22`，并确认 package.json 有 packageManager 字段；Cloudflare 会自动启用 corepack |
| 音乐/图片仍显示旧版 | 确认 `public/_headers` 中的规则匹配的是 Cloudflare Pages 上的真实路径（部署后站点是根路径） |
| 旧书签 `/ahhhhhn0Q932/` 打不开 | `public/_redirects` 中的 301 规则需要重新部署才生效 |
| 想回退到 GitHub Pages | 不改代码，GitHub Pages 站点一直在线；只是链接前缀不同 |
