# Design System: ahhhhhn 个人主页（Win11 Acrylic / Mica）

> 本文件遵循 [awesome-design-md / Stitch DESIGN.md](https://github.com/VoltAgent/awesome-design-md) 规范，是给所有 AI Agent 读取的**视觉设计系统文档**。
> 分工：`AGENTS.md` 定义「怎么构建」，本文件定义「长什么样」。**任何新增页面、组件、弹层、卡片、按钮、动画、配色改动之前，必须先读本文件并严格遵守。**
> 本文件是单一视觉真相来源（Single Source of Truth）；`src/styles/global.css` 的 `:root` 变量是它的代码映射，两者不一致时以本文件为准并同步修正 CSS。

## 1. Visual Theme & Atmosphere

- **定位**：Windows 11 亚克力 / Mica 风格的个人空间——圆角、半透明毛玻璃面板、轻薄的白色高光边框、柔和投影，衬在可随浅/深色切换的抽象壁纸之上。
- **气质**：清爽、安静、有呼吸感，像 Win11 设置窗口而不是营销落地页。不堆砌渐变、不用霓虹、不做花哨 hero 大图。
- **深浅色双主题**：
  - 浅色：浅蓝白 Bloom 柔光壁纸（`public/wallpaper-light.jpg`）+ 高透白玻璃面板，整体明亮通透（避免发灰发闷）。
  - 深色：深靛蓝夜色壁纸（`public/wallpaper-dark.jpg`）+ 深蓝灰玻璃面板；背景强制暗化，保证白字清晰。
- **核心特征**：
  - 桌面左侧固定 240px 毛玻璃导航栏，右侧主内容区（文章页额外出现右侧大纲栏）；
  - 手机端顶栏 + 抽屉导航，右下角悬浮三层音乐播放器，左下角「大纲 ☰」悬浮按钮；
  - 卡片以 `--radius-card` 圆角 + `--border-line` 细边 + `--shadow-card` 柔和阴影呈现；
  - 爱好气泡是半透明亚克力玻璃球（backdrop blur + 高光边 + 半透明白纱图标垫），可物理碰撞拨动。

## 2. Color Palette & Roles

全部色值以 `src/styles/global.css` 的 `:root` / `:root[data-theme="dark"]` 为准：

| Token | 浅色 | 深色 | 用途 |
|---|---|---|---|
| `--accent` | `#2563eb` | `#60a5fa` | 主强调色：链接、激活态、播放键、focus |
| `--accent-strong` | `#1d4ed8` | `#3b82f6` | 主按钮底色 |
| `--accent-soft` | `rgba(37,99,235,.12)` | `rgba(96,165,250,.15)` | 徽章/选中行浅底 |
| `--accent-text` | `#1d4ed8` | `#93c5fd` | 强调文字、选中项文字 |
| `--bg-base` | `#dfe9f7` | `#0f1624` | 页面兜底底色 |
| `--surface` | `rgba(255,255,255,.66)` | `rgba(26,33,48,.64)` | 卡片/导航/面板主玻璃面 |
| `--surface-strong` | `rgba(255,255,255,.84)` | `rgba(31,39,56,.86)` | 悬浮播放器、置顶层 |
| `--surface-subtle` | `rgba(255,255,255,.44)` | `rgba(255,255,255,.05)` | 表格头、条目底 |
| `--surface-hover` | `rgba(255,255,255,.78)` | `rgba(255,255,255,.09)` | hover 态 |
| `--border-subtle` | `rgba(255,255,255,.65)` | `rgba(255,255,255,.12)` | 玻璃高光边 |
| `--border-line` | `rgba(15,23,42,.08)` | `rgba(255,255,255,.08)` | 分隔线、细边框 |
| `--text-primary` | `#111827` | `#f1f5f9` | 主文字 |
| `--text-secondary` | `#4b5563` | `#cbd5e1` | 正文、次要信息 |
| `--text-muted` | `#475569`（可读性增强版） | `#b6c3d8` | 说明、时间戳、页码 |
| `--shadow-card` | `0 4px 24px rgba(15,23,42,.07)` | `0 6px 28px rgba(0,0,0,.32)` | 卡片阴影 |
| `--shadow-pop` | `0 20px 60px rgba(15,23,42,.24)` | `0 24px 70px rgba(0,0,0,.55)` | 弹层/浮层阴影 |

**语义色**：成功 `#16a34a` / 警示 `#ea580c` / 失败 `#dc2626` / 提示 `#2563eb`；彩色 Callout 标注块沿用其类型配色（note 蓝、tip 青、warning 橙、failure 红、success 绿、example 紫）。

## 3. Typography Rules

- **字体族**：`--font-sans: "Segoe UI Variable Text", "Segoe UI", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", system-ui, sans-serif`；代码 `--font-mono: "Cascadia Code", "Consolas", "JetBrains Mono", monospace`。**全部自托管系统字体，不引外部 CDN 字体。**
- **层级**：
  - 页面主标题 `.page-title`：24px / 700（手机同）
  - 文章正文标题 `.article-title-h1`：25px / 700
  - 区块标题 `.section-head h2`：18–20px / 650
  - 卡片标题 `.project-title` / `.entry-title`：16–17px / 650
  - 正文 `.prose`：15–16px，行高 1.75–2.0
  - 辅助说明 `.muted.small` / `.entry-desc`：12–13px，颜色 `--text-muted`
  - 徽章 `.badge` / `.tag`：11–12px
- **原则**：中文标题克制不夸大，用字重与间距建立层级而非堆颜色；正文与背景之间必须保证足够对比度（浅色模式小字不低于 `#475569`，深色模式不低于 `#b6c3d8`）；直接铺在壁纸上的页头说明加柔和文字描影保护。

## 4. Component Stylings

- **圆角体系**：`--radius-window: 16px`（窗口/抽屉）、`--radius-card: 12px`（卡片）、`--radius-ctrl: 8px`（按钮/输入框）、胶囊 `999px`（徽章、悬浮按钮、气泡）。
- **按钮 `.btn`**：玻璃底 + 细边，hover 轻微提亮并 `translateY(-1px)`；主按钮 `.btn-primary` 用 `--accent-strong` 白字；**所有按钮点击必须有缩放反馈**（`transform: scale(.96)` 或等效）。
- **卡片 `.card`**：`background: var(--surface)`、`backdrop-filter: blur(var(--glass-blur)) saturate(180%)`、`border: 1px solid var(--border-line)`、`border-radius: var(--radius-card)`、`box-shadow: var(--shadow-card)`。
- **强调卡片 `.card.project-card`**：hover 上浮 + 阴影加深。
- **Callout 彩色标注块**（`.callout`）：左边框 4px 语义色 + 同色浅底 + 图标标题；可折叠变体 `.callout-toggle` 带箭头 ▸/▾，点击展开收起。
- **文章正文 Callout 之外**：`.prose blockquote` 保留蓝色引用样式；代码块 Shiki 主题 `github-light` / `github-dark-dimmed`，浅底 `#f6f8fa`、深底 `#1a2233`，用 `!important` 覆盖内联样式。
- **兴趣气泡 `.bubble-icon`**：半透明彩色玻璃球（`backdrop-filter: blur(14px) saturate(175%)` + 白色高光描边 + 顶部高光渐变），内部图标垫在 80% 直径的半透明白纱圆垫上；可拖动碰撞，点击弹窗。
- **弹窗 `.modal-mask` / `.modal-card` / `.lightbox`**：见第 7 节硬规则，一律**不透明实色面板 + 整页浮层**。
- **音乐播放器三层**：
  - 第一层紧凑条（右下角 330px 玻璃卡，含小封面、歌名、进度条与缓存进度层浅蓝、控件）；
  - 第二层快速歌单（点歌单图标展开）；
  - 第三层全屏播放器（点标题栏/⤢/左侧「音乐播放」打开）：封面铺满叠模糊与暗化背景，左栏封面控制、右栏歌词与歌单，手机用「歌词 / 歌单」标签切换；**封面不做整圈旋转**，仅轻微上下浮动。
- **项目详情弹窗**：卡片「项目详情」按钮打开全局弹窗，显示完整介绍与多图（NAS、班级网站等）。

## 5. Layout Principles

- **间距**：卡片内边距 16–22px；区块间距 20–28px；页面边距桌面 26px 32px、手机 16px 14px；`.main` 底部留 110–120px 给悬浮播放器。
- **桌面布局**：左侧 240px 导航 + 主内容；文章页 `.article-layout` 为正文 + 右侧大纲两栏（宽度 ≤1180px 时隐藏右栏，改用左下角大纲悬浮按钮）。
- **手机布局**：顶栏 56px + 抽屉导航；页头标题与返回按钮换行排列（按钮不竖排）；禁止整页横向滚动（`html, body { overflow-x: clip }`），超宽代码块/表格只在容器内横向滚动。
- **左右边距对齐**：固定定位元素必须相对视口对齐，不被宽内容撑出屏幕；手机大纲按钮左下角 `left:16px`，播放器右下角 `right:12px`，两者互不重叠。
- **留白**：不追求填满，卡片之间保留呼吸空间；列表超过 6 项时优先可滚动容器或分页，不无限堆长页。

## 6. Depth & Elevation

层级由低到高（z-index 由小到大）：
1. 壁纸层 `.wallpaper`（`z-index: -2`，纯 CSS 按 `data-theme` 强绑定深浅壁纸，`!important` 防 ClientRouter 替换回浅色）；
2. 页面内容 `.shell` / `.main`；
3. 悬浮大纲按钮 `.toc-fab`（`z-index: 65`）；
4. 悬浮音乐播放器 `.player`（`z-index: 70`）；
5. 导航抽屉遮罩/面板（`84` / `85`）；
6. 全屏音乐播放器 `.mp-fullscreen`、弹窗 `.modal-mask`、灯箱 `.lightbox`（`z-index: 200` 以上，覆盖一切）。

阴影只用 `--shadow-card` 与 `--shadow-pop` 两档，禁止多层花哨彩色发光。

## 7. Do's and Don'ts（硬规则，必须遵守）

**Do：**
1. **所有弹层、抽屉、卡片、面板一律使用不透明实色背景**（高不透明度纯色/深色实底，必要时极轻模糊但视觉上必须不透明），禁止肉眼可见的半透明叠加透出下层文字。
2. **所有弹窗/确认框/详情卡必须挂整页浮层**（`position: fixed; inset: 0` 的遮罩中心），禁止嵌在局部容器内部造成错位或裁切。
3. **所有新增界面必须做动画适配**：入场淡入 / 滑入（150–250ms ease），按钮点击缩放反馈；深色与浅色都要测试。
4. 深浅色主题切换后**必须保持**：`localStorage` 为唯一真值，ClientRouter 切页时通过 `astro:before-swap` / `astro:page-load` 强制同步 `data-theme`、壁纸与按钮文案，绝不切页掉回浅色。
5. 静态资源全部自托管（用户网络访问 cdn.jsdelivr.net 等常 ECONNRESET），`public/` 下路径一律用 `withBase()`；Markdown 内 `/` 开头路径由 `rehype-base-paths` 自动补前缀。
6. 新增图片/视频素材时同步放 `.nomedia` 防进手机相册；构建在 `/tmp` 副本里做（`/sdcard` FUSE 不支持软链接与原生 .so）。

**Don't：**
1. 不要用半透明叠加的弹层、抽屉、卡片（用户明确否决）。
2. 不要把弹窗嵌进局部容器。
3. 不要给方形/像素封面做整圈旋转动画（草方块 etc. 会转成菱形）。
4. 不要让任何文字在壁纸或图片上不可读（灰字必须有足够对比度）。
5. 不要修改仓库根目录 `README.md`（内容 `**Sleeping...**`，同步用户 GitHub 主页简介，绝对保持原样）。
6. 不要用外部 CDN 引用字体、CSS、JS 或图片。
7. 不要写死 `ahhhhhn0Q932.github.io` 子路径；base 由 `astro.config.mjs` 自动识别（GitHub Pages 项目仓库 `/ahhhhhn0Q932`，`CF_PAGES=1` 或 `.github.io` 仓库自动 `/`）。

## 8. Responsive Behavior

- **断点**：`1180px`（隐藏桌面右大纲，启用左下角大纲悬浮按钮）、`860px`（桌面导航 → 顶栏+抽屉，单栏布局，手机播放器与全屏播放器单栏）。
- **触控目标**：按钮与气泡最小 36–44px；手机端播放器宽度 `min(320px, calc(100vw - 96px))`，与左下角大纲按钮不重叠。
- **折叠策略**：手机端全屏播放器的歌词/歌单用标签切换；页头返回按钮自动换行；代码块内部横向滚动而页面不横向滚动。
- **窄屏档**：`<380px` 时播放器进一步自适应但绝不溢出屏幕。

## 9. Agent Prompt Guide

在给 AI Agent 下 UI 任务时，可直接附一句：

> 「请先阅读项目根目录的 `DESIGN.md`，严格按其中的 Win11 亚克力设计系统、配色 token、9 章节规则与第 7 节硬规则实现；所有弹层不透明、弹窗挂整页浮层、新增界面做动画适配，并在深浅色与手机/桌面双端验证。」

**自检清单**（每次 UI 改动提交前过一遍）：
- [ ] 是否使用了 `:root` 既有 CSS 变量而非自造色值？
- [ ] 所有弹层/抽屉/卡片是否不透明？弹窗是否挂整页浮层？
- [ ] 新增界面是否有入场/点击动画？
- [ ] 深色 + 浅色、手机 + 桌面是否都可读且不溢出？
- [ ] 资源路径是否走 `withBase()` 且静态自托管？
- [ ] 是否未触碰根 `README.md`？
- [ ] 是否在 `/tmp` 构建副本验证通过？
