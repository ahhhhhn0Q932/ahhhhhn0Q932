# 工程约定（所有在本仓库工作的 AI Agent 必读）

## 视觉设计（最高优先级）
- **动手任何 UI 改动前，必须先完整阅读根目录的 `DESIGN.md`**，并严格遵循其中的 Win11 亚克力/Mica 设计系统、配色 token、排版层级、组件样式与第 7 节硬规则。
- `DESIGN.md` 是视觉单一真相来源；若与现有代码不一致，以 `DESIGN.md` 为准并同步修正代码。
- 三条不可违背的 UI 铁律：
  1. 所有弹层/抽屉/卡片/面板**不透明实色背景**，禁止半透明叠加；
  2. 所有弹窗/详情卡/确认框**挂整页浮层**，不嵌局部容器；
  3. 所有新增界面**做动画适配**（入场淡入/滑入 + 按钮点击缩放反馈）。
- 深浅色主题必须保持（localStorage 唯一真值 + ClientRouter 切页同步）；手机/桌面双端都要验证；所有静态资源自托管、路径走 `withBase()`。

## 硬性禁区
- **绝对不要修改仓库根目录 `README.md`**（内容 `**Sleeping...**`，直接同步用户 GitHub 主页简介）。
- 不要在 `/sdcard` 仓库目录直接构建（FUSE 不支持软链接和原生 .so）；先在 `/tmp/homepage-build` 副本拷贝 `src public scripts astro.config.mjs package.json`，跑 `node scripts/sync-assets.mjs && npx astro build` 验证通过后再提交推送。
- 新增图片/视频素材时同步放置 `.nomedia` 防进手机相册（仓库内 `.nomedia` 已被 `.gitignore`/本地 exclude 忽略）。
- 静态资源全部自托管，禁止引用外部 CDN（cdn.jsdelivr.net / raw.githubusercontent.com 等常 ECONNRESET）。

## 构建与部署
- `astro.config.mjs` 自动识别 base：GitHub Pages 项目仓库用 `/ahhhhhn0Q932`，`CF_PAGES=1` 或 `.github.io` 仓库自动 `/`；Cloudflare Pages 部署见 `docs/Cloudflare部署指南.md`。
- `scripts/sync-assets.mjs` 扫描 `public/music/` 生成歌单与 `public/data/playlist.json`；歌曲元数据覆盖放在 `public/music/playlist.json`，封面在 `public/music/covers/`（已纳入版本管理）。
- Git：Agent 可直接 `git commit` 与 `git push`（用户已授权）；强推/删远端分支需确认。

## 内容维护
- 文章 `src/content/blog/`、资料库 Markdown `src/content/library/`、好物推荐 `src/content/goods/`、PDF `public/files/`。
- 资料库支持 Obsidian 风格 `[[双链]]`、`![[图片]]`、Callout 彩色批注 `[!note]` 与 KaTeX 公式；Markdown 内 `/` 开头路径由 `rehype-base-paths` 自动补 base 前缀。
- 需要用户提供素材时，汇总写入 `MATERIALS.md`。
