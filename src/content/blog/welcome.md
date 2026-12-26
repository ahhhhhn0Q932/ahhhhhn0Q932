---
title: 这个网站是怎么运作的
description: 第一篇博客文章：怎么传文章、怎么写公式和双链，以及为什么页面切来切去音乐都不会停。
date: 2026-12-27
tags:
  - 博客
  - 使用说明
---

## 欢迎

这里是 `ahhhhhhn` 的个人网站。这个页面是由 Markdown 自动转换成静态 HTML 生成的，上传日期写在文章开头的 `date` 里；如果没写，会自动取文件第一次提交到 git 的日期。

## 怎么发一篇新文章

1. 在仓库的 `src/content/blog/` 目录里新建一个 `.md` 文件，例如 `my-note.md`。
2. 文件最上面加上标题（可选填 `date`、`tags`、`description`）：

```markdown
---
title: 我的新文章
description: 一句话简介
date: 2026-12-27
tags: [随笔]
---

## 第一节

正文内容……
```

3. push 到 GitHub，`main` 分支会自动构建并更新到网站上。

## 数学公式

支持用 `$...$` 写行内公式，比如加速度 $a = \frac{\Delta v}{\Delta t}$；用 `$$...$$` 写独立公式，例如抛体运动：

$$y = v_0 t \sin\theta - \frac{1}{2} g t^2$$

## Obsidian 风格双链

在正文里写 `[[Project-Ladder]]`（或文件名、完整标题的一部分）会自动变成文章之间的跳转链接，例如：[[Project-Ladder|为什么想做这个项目]]。写 `[[不存在的文章]]` 时会显示成灰色的虚线提示，方便你之后补写。
