// 支持 Obsidian / GitHub 风格 Callout 标注块（Markdown 渲染时转成漂亮卡片，支持 + / - 折叠）
const CALLOUT_TYPES = {
  note: { color: '#2563eb', bg: 'rgba(37, 99, 235, 0.09)', border: 'rgba(37, 99, 235, 0.25)', icon: 'ℹ️', label: '笔记' },
  tip: { color: '#0d9488', bg: 'rgba(13, 148, 136, 0.09)', border: 'rgba(13, 148, 136, 0.25)', icon: '💡', label: '技巧' },
  info: { color: '#0284c7', bg: 'rgba(2, 132, 199, 0.09)', border: 'rgba(2, 132, 199, 0.25)', icon: 'ℹ️', label: '信息' },
  question: { color: '#65a30d', bg: 'rgba(101, 163, 13, 0.09)', border: 'rgba(101, 163, 13, 0.25)', icon: '❓', label: '提问' },
  warning: { color: '#ea580c', bg: 'rgba(234, 88, 12, 0.1)', border: 'rgba(234, 88, 12, 0.28)', icon: '⚠️', label: '注意' },
  caution: { color: '#d97706', bg: 'rgba(217, 119, 6, 0.1)', border: 'rgba(217, 119, 6, 0.28)', icon: '⚠️', label: '小心' },
  failure: { color: '#dc2626', bg: 'rgba(220, 38, 38, 0.09)', border: 'rgba(220, 38, 38, 0.26)', icon: '❌', label: '错误' },
  danger: { color: '#dc2626', bg: 'rgba(220, 38, 38, 0.09)', border: 'rgba(220, 38, 38, 0.26)', icon: '⛔', label: '危险' },
  error: { color: '#dc2626', bg: 'rgba(220, 38, 38, 0.09)', border: 'rgba(220, 38, 38, 0.26)', icon: '❌', label: '错误' },
  success: { color: '#16a34a', bg: 'rgba(22, 163, 74, 0.09)', border: 'rgba(22, 163, 74, 0.25)', icon: '✅', label: '成功' },
  example: { color: '#9333ea', bg: 'rgba(147, 51, 234, 0.09)', border: 'rgba(147, 51, 234, 0.25)', icon: '🧩', label: '示例' },
  abstract: { color: '#0d9488', bg: 'rgba(13, 148, 136, 0.09)', border: 'rgba(13, 148, 136, 0.25)', icon: '📋', label: '摘要' },
  summary: { color: '#0d9488', bg: 'rgba(13, 148, 136, 0.09)', border: 'rgba(13, 148, 136, 0.25)', icon: '📋', label: '总结' },
  tldr: { color: '#0d9488', bg: 'rgba(13, 148, 136, 0.09)', border: 'rgba(13, 148, 136, 0.25)', icon: '📋', label: '总结' },
  quote: { color: '#64748b', bg: 'rgba(100, 116, 139, 0.09)', border: 'rgba(100, 116, 139, 0.25)', icon: '💬', label: '引用' },
};

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function rehypeCallouts() {
  return (tree) => {
    function visit(node) {
      if (!node || !Array.isArray(node.children)) return;
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (child.type === 'element' && child.tagName === 'blockquote') {
          const firstP = child.children.find((c) => c.type === 'element' && c.tagName === 'p');
          const rawText = extractText(firstP);
          const m = rawText.match(/^\s*\[!([a-zA-Z]+)\]([+-]?)[ \t]*(.*)$/);
          if (m && (CALLOUT_TYPES[m[1].toLowerCase()] || true)) {
            const key = m[1].toLowerCase();
            const cfg = CALLOUT_TYPES[key] || CALLOUT_TYPES.note;
            const fold = m[2];
            const titleText = m[3] && m[3].trim() ? m[3].trim() : cfg.label;
            // 从第一个 <p> 中删掉第一行标记，若后面还有文字保留
            const newFirst = stripFirstLine(firstP, m[0].length);
            if (newFirst === null) {
              child.children = child.children.filter((c) => c !== firstP);
            }
            // 去掉紧跟的空文本节点
            child.children = child.children.filter((c, idx) => !(c.type === 'text' && !c.value.trim() && idx < 2));

            // 递归处理内层嵌套 callout
            visit(child);

            const innerChildren = child.children.map((c) => toHtml(c)).join('');
            const colorStyle = `--callout-color:${cfg.color};--callout-bg:${cfg.bg};--callout-border:${cfg.border}`;
            const tagName = fold ? 'details' : 'div';
            const openAttr = fold === '+' ? ' open' : '';
            const summaryHtml = fold
              ? `<summary class="callout-title" style="cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;font-weight:600;color:${cfg.color}">${cfg.icon}<span>${esc(titleText)}</span></summary>`
              : `<div class="callout-title" style="font-weight:600;color:${cfg.color};display:flex;align-items:center;gap:8px;margin-bottom:6px">${cfg.icon}<span>${esc(titleText)}</span></div>`;
            node.children[i] = {
              type: 'raw',
              value: `<${tagName} class="callout callout-${key}" style="${colorStyle};background:${cfg.bg};border:1px solid ${cfg.border};border-left:4px solid ${cfg.color};border-radius:10px;padding:10px 14px;margin:14px 0"${openAttr}>${summaryHtml}<div class="callout-body">${innerChildren}</div></${tagName}>`,
            };
            continue;
          }
        }
        visit(child);
      }
    }
    visit(tree);
  };
}

function extractText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value;
  if (node.type === 'element') return (node.children || []).map(extractText).join('');
  return '';
}

function stripFirstLine(pNode, matchedLen) {
  if (!pNode || !pNode.children) return null;
  let remaining = matchedLen;
  for (let i = 0; i < pNode.children.length; i++) {
    const c = pNode.children[i];
    if (c.type === 'text') {
      if (remaining >= c.value.length) {
        remaining -= c.value.length;
        c.value = '';
      } else {
        c.value = c.value.slice(remaining).replace(/^[ \t]*\n?/, '');
        remaining = 0;
      }
    }
  }
  const left = extractText(pNode).replace(/^\s+/, '');
  if (!left.trim()) return null;
  // 直接重新构造只含剩余文本的简单 p（保留首行之后的格式简化处理）
  pNode.children = [{ type: 'text', value: left }];
  return pNode;
}

// 将 hast 节点转回 HTML 字符串（由 unified 的 innerHTML 处理，这里简单递归转）
function toHtml(node) {
  if (!node) return '';
  if (node.type === 'text') return esc(node.value);
  if (node.type === 'raw') return node.value;
  if (node.type === 'element') {
    const attrs = Object.entries(node.properties || {})
      .map(([k, v]) => {
        const attr = k === 'className' ? 'class' : k;
        if (Array.isArray(v)) return `${attr}="${esc(v.join(' '))}"`;
        if (v === true) return attr;
        return `${attr}="${esc(String(v))}"`;
      })
      .join(' ');
    const inner = (node.children || []).map(toHtml).join('');
    if (['br', 'hr', 'img', 'input'].includes(node.tagName)) return `<${node.tagName}${attrs ? ' ' + attrs : ''}>`;
    return `<${node.tagName}${attrs ? ' ' + attrs : ''}>${inner}</${node.tagName}>`;
  }
  return '';
}
