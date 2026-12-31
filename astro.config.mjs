import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import fs from 'node:fs';
import path from 'node:path';
import { remarkWikilinks } from './src/plugins/remark-wikilinks.mjs';
import { remarkCallouts } from './src/plugins/remark-callouts.mjs';
import { rehypeBasePaths } from './src/plugins/rehype-base-paths.mjs';

// 部署目标自动识别：
// 1) GitHub Pages 的「项目仓库」网址是 https://<user>.github.io/<repo>/，需要 /ahhhhhn0Q932 前缀；
// 2) GitHub Pages 的「<user>.github.io 仓库」以及 Cloudflare Pages / 其他根路径平台都不需要前缀。
// 3) 也可用环境变量 SITE_BASE / SITE_URL 显式覆盖。
const ghRepo = process.env.GITHUB_REPOSITORY || '';
const isUserSiteRepo = ghRepo.toLowerCase().endsWith('.github.io') || ghRepo.toLowerCase().endsWith('/ahhhhhn0q932.github.io');
// Cloudflare Pages 构建环境会注入 CF_PAGES=1，站点部署在域名根路径
const isCloudflarePages = process.env.CF_PAGES === '1' || Boolean(process.env.CF_PAGES_BRANCH);
const base = process.env.SITE_BASE || (isUserSiteRepo || isCloudflarePages ? '/' : '/ahhhhhn0Q932');
const site = process.env.SITE_URL || 'https://ahhhhhn0Q932.github.io';

// 扫描所有 Markdown 标题/文件名，供 Obsidian 风格 [[双链]] 跳转使用
function collectPages() {
  const map = {};
  const sections = [
    { dir: 'src/content/blog', route: 'blog' },
    { dir: 'src/content/library', route: 'library' },
    { dir: 'src/content/goods', route: 'goods' },
  ];
  for (const sec of sections) {
    if (!fs.existsSync(sec.dir)) continue;
    const walk = (dir) => {
      for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, item.name);
        if (item.isDirectory()) walk(full);
        else if (item.name.endsWith('.md')) {
          const rel = path.relative(sec.dir, full).split(path.sep).join('/');
          const id = rel.replace(/\.md$/, '');
          const raw = fs.readFileSync(full, 'utf8');
          const titleMatch = raw.match(/^title:\s*["']?(.+?)["']?\s*$/m);
          const title = titleMatch ? titleMatch[1].trim() : path.basename(id);
          const url = `${base}/${sec.route}/${encodeURI(id)}/`.replace(/\/{2,}/g, '/').replace(`${base}/`, `${base}/`);
          const entry = { url: `${base}/${sec.route}/${id.split('/').map(encodeURIComponent).join('/')}/`, title };
          map[id.toLowerCase()] = entry;
          map[path.basename(id).toLowerCase()] = entry;
          map[title.toLowerCase()] = entry;
        }
      }
    };
    walk(sec.dir);
  }
  return map;
}

// 扫描 public/images 下的图片，供 ![[图片.png]] 嵌入使用
function collectImages() {
  const map = {};
  const root = 'public/images';
  if (!fs.existsSync(root)) return map;
  const walk = (dir) => {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, item.name);
      if (item.isDirectory()) walk(full);
      else if (/\.(png|jpe?g|gif|webp|svg|avif)$/i.test(item.name)) {
        const rel = path.relative(root, full).split(path.sep).join('/');
        const relEnc = rel.split('/').map(encodeURIComponent).join('/');
        map[item.name.toLowerCase()] = `${base}/images/${relEnc}`;
        map[rel.toLowerCase()] = `${base}/images/${relEnc}`;
      }
    }
  };
  walk(root);
  return map;
}

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: {
    remarkPlugins: [
      remarkCallouts,
      remarkMath,
      [
        remarkWikilinks,
        {
          pages: collectPages(),
          images: collectImages(),
        },
      ],
    ],
    rehypePlugins: [
      [rehypeBasePaths, { base }],
      [rehypeKatex, { strict: false }],
    ],
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
      wrap: true,
    },
  },
});
