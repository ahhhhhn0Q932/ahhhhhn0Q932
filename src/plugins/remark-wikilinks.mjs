// 支持 Obsidian 风格语法：
//   [[文章名]]、[[文章名|显示文字]]、[[文章名#小标题]]
//   ![[图片.png]]（图片放在 public/images/ 下）
export function remarkWikilinks(options = {}) {
  const pages = options.pages || {};
  const images = options.images || {};

  const re = /(!?)\[\[([^\]|#\n]+)(?:#([^\]|]+))?(?:\|([^\]]+))?\]\]/g;

  function transformText(value) {
    const nodes = [];
    let last = 0;
    let m;
    re.lastIndex = 0;
    while ((m = re.exec(value)) !== null) {
      if (m.index > last) nodes.push({ type: 'text', value: value.slice(last, m.index) });
      const isEmbed = m[1] === '!';
      const target = m[2].trim();
      const anchor = m[3] ? m[3].trim() : '';
      const alias = m[4] ? m[4].trim() : '';
      if (isEmbed) {
        const key = target.toLowerCase();
        const src = images[key] || `/images/${encodeURI(target)}`;
        nodes.push({
          type: 'html',
          value: `<img class="wiki-embed" src="${src}" alt="${(alias || target).replace(/"/g, '&quot;')}" loading="lazy" decoding="async" />`,
        });
      } else {
        const entry =
          pages[target.toLowerCase()] ||
          Object.keys(pages).find((k) => k.length >= 2 && k.includes(target.toLowerCase()) && pages[k]) &&
            pages[Object.keys(pages).find((k) => k.length >= 2 && k.includes(target.toLowerCase()) && pages[k])];
        const hash = anchor ? `#${encodeURI(anchor.toLowerCase().replace(/\s+/g, '-'))}` : '';
        const label = alias || target;
        if (entry) {
          nodes.push({
            type: 'html',
            value: `<a class="wikilink" href="${entry.url}${hash}">${label}</a>`,
          });
        } else {
          nodes.push({
            type: 'html',
            value: `<span class="wikilink-missing" title="未找到对应页面：${target.replace(/"/g, '&quot;')}">${label}</span>`,
          });
        }
      }
      last = m.index + m[0].length;
    }
    if (nodes.length === 0) return null;
    if (last < value.length) nodes.push({ type: 'text', value: value.slice(last) });
    return nodes;
  }

  function walk(node) {
    if (!node.children || !Array.isArray(node.children)) return;
    // 跳过代码块与行内代码
    for (let i = 0; i < node.children.length; i++) {
      const child = node.children[i];
      if (child.type === 'text') {
        const rep = transformText(child.value);
        if (rep) {
          node.children.splice(i, 1, ...rep);
          i += rep.length - 1;
        }
      } else if (child.type !== 'code' && child.type !== 'inlineCode' && child.type !== 'html') {
        walk(child);
      }
    }
  }

  return (tree) => walk(tree);
}
