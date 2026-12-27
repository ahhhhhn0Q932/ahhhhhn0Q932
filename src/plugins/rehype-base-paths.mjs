// 自动为 Markdown 里的根路径资源（以 / 开头但不是 http/https 或已带 base 的路径）补上 Astro base 前缀
export function rehypeBasePaths(options = {}) {
  const base = (options.base || '/').replace(/\/$/, '');
  return (tree) => {
    function walk(node) {
      if (!node || !Array.isArray(node.children)) return;
      for (const child of node.children) {
        if (child.type === 'element' && child.properties) {
          for (const key of ['src', 'href']) {
            const val = child.properties[key];
            if (typeof val === 'string' && val.startsWith('/') && !val.startsWith('//')) {
              if (base && !val.startsWith(base + '/') && val !== base) {
                child.properties[key] = base + val;
              }
            }
          }
        }
        walk(child);
      }
    }
    walk(tree);
  };
}
