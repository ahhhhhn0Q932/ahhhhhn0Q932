export interface TocNode {
  depth: number;
  slug: string;
  text: string;
  children: TocNode[];
}

export function buildTocTree(headings: { depth: number; slug: string; text: string }[]): TocNode[] {
  const roots: TocNode[] = [];
  const stack: TocNode[] = [];
  for (const h of headings) {
    if (h.depth < 2 || h.depth > 4) continue;
    const node: TocNode = { depth: h.depth, slug: h.slug, text: h.text, children: [] };
    while (stack.length && stack[stack.length - 1].depth >= node.depth) stack.pop();
    if (stack.length) stack[stack.length - 1].children.push(node);
    else roots.push(node);
    stack.push(node);
  }
  return roots;
}
