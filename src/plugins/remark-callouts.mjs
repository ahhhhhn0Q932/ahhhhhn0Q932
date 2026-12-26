// 在 Markdown 语法树（mdast）阶段把 Obsidian 风格 Callout 转成标准 div 节点
// 内部公式、双链、代码、表格全部由 Astro 原生管线渲染
const TYPES = {
  note: { color: '#2563eb', bg: 'rgba(37, 99, 235, 0.09)', border: 'rgba(37, 99, 235, 0.25)', icon: '📝', label: '笔记' },
  tip: { color: '#0d9488', bg: 'rgba(13, 148, 136, 0.09)', border: 'rgba(13, 148, 136, 0.25)', icon: '💡', label: '技巧' },
  info: { color: '#0284c7', bg: 'rgba(2, 132, 199, 0.09)', border: 'rgba(2, 132, 199, 0.25)', icon: 'ℹ️', label: '信息' },
  question: { color: '#65a30d', bg: 'rgba(101, 163, 13, 0.09)', border: 'rgba(101, 163, 13, 0.25)', icon: '❓', label: '提问' },
  warning: { color: '#ea580c', bg: 'rgba(234, 88, 12, 0.1)', border: 'rgba(234, 88, 12, 0.28)', icon: '⚠️', label: '注意' },
  caution: { color: '#d97706', bg: 'rgba(217, 119, 6, 0.1)', border: 'rgba(217, 119, 6, 0.28)', icon: '⚠️', label: '小心' },
  failure: { color: '#dc2626', bg: 'rgba(220, 38, 38, 0.09)', border: 'rgba(220, 38, 38, 0.26)', icon: '❌', label: '错因' },
  danger: { color: '#dc2626', bg: 'rgba(220, 38, 38, 0.09)', border: 'rgba(220, 38, 38, 0.26)', icon: '⛔', label: '危险' },
  error: { color: '#dc2626', bg: 'rgba(220, 38, 38, 0.09)', border: 'rgba(220, 38, 38, 0.26)', icon: '❌', label: '错误' },
  success: { color: '#16a34a', bg: 'rgba(22, 163, 74, 0.09)', border: 'rgba(22, 163, 74, 0.25)', icon: '✅', label: '结论' },
  example: { color: '#9333ea', bg: 'rgba(147, 51, 234, 0.09)', border: 'rgba(147, 51, 234, 0.25)', icon: '🧩', label: '示例' },
  abstract: { color: '#0d9488', bg: 'rgba(13, 148, 136, 0.09)', border: 'rgba(13, 148, 136, 0.25)', icon: '📋', label: '摘要' },
  summary: { color: '#0d9488', bg: 'rgba(13, 148, 136, 0.09)', border: 'rgba(13, 148, 136, 0.25)', icon: '📋', label: '总结' },
  tldr: { color: '#0d9488', bg: 'rgba(13, 148, 136, 0.09)', border: 'rgba(13, 148, 136, 0.25)', icon: '📋', label: '总结' },
  quote: { color: '#64748b', bg: 'rgba(100, 116, 139, 0.09)', border: 'rgba(100, 116, 139, 0.25)', icon: '💬', label: '引用' },
};

export function remarkCallouts() {
  return (tree) => {
    function transform(parent) {
      if (!Array.isArray(parent.children)) return;
      for (let i = 0; i < parent.children.length; i++) {
        const node = parent.children[i];
        if (node.type === 'blockquote') {
          const first = node.children[0];
          const m = first && first.type === 'paragraph' && Array.isArray(first.children)
            ? matchCalloutTitle(first)
            : null;
          if (m) {
            const { cfg, fold, titleText, restInlineNodes } = m;
            const bodyChildren = [];
            if (restInlineNodes.length) bodyChildren.push({ type: 'paragraph', children: restInlineNodes });
            bodyChildren.push(...node.children.slice(1));

            const arrowClass = fold ? ' callout-arrow' : '';
            const titlePara = {
              type: 'paragraph',
              data: {
                hName: 'div',
                hProperties: {
                  className: fold ? ['callout-title', 'callout-toggle'] : ['callout-title'],
                  style: `color:${cfg.color};margin:0;font-weight:600;font-size:14.5px;display:flex;align-items:center;gap:8px;${fold ? 'cursor:pointer;user-select:none' : ''}`,
                },
              },
              children: [
                {
                  type: 'paragraph',
                  data: {
                    hName: 'span',
                    hProperties: { className: ['callout-title-text'], style: 'display:inline-flex;align-items:center;gap:6px' },
                  },
                  children: [
                    { type: 'text', value: `${cfg.icon}  ${titleText}` },
                    ...(fold ? [{ type: 'text', value: '' }] : []),
                  ],
                },
              ].slice(0, 1),
            };
            if (fold) {
              titlePara.children = [
                { type: 'text', value: `${cfg.icon}  ${titleText}` },
              ];
              titlePara.children.push({
                type: 'text',
                data: { hName: 'span', hProperties: { className: ['callout-arrow-text'], style: 'margin-left:auto;font-size:12px;opacity:0.8' } },
                value: fold === '+' ? '▾' : '▸',
              });
              titlePara.data.hProperties.style += ';justify-content:space-between';
            }

            const outerStyle = `border:1px solid ${cfg.border};border-left:4px solid ${cfg.color};background:${cfg.bg};border-radius:10px;padding:11px 15px;margin:14px 0`;
            const bodyDiv = {
              type: 'div',
              children: bodyChildren,
              data: {
                hName: 'div',
                hProperties: { className: ['callout-body'], style: fold ? 'margin-top:8px' : 'margin-top:6px' },
              },
            };

            const outerChildren = fold ? [titlePara, bodyDiv] : [titlePara, bodyDiv];
            parent.children[i] = {
              type: 'div',
              children: outerChildren,
              data: {
                hName: 'div',
                hProperties: {
                  className: [
                    'callout',
                    `callout-${cfg.key}`,
                    ...(fold ? ['callout-collapsible', fold === '+' ? 'open' : 'collapsed'] : []),
                  ],
                  style: outerStyle,
                },
              },
            };
          }
        }
        transform(node);
      }
    }
    transform(tree);
  };
}

function matchCalloutTitle(p) {
  let lineText = '';
  let brIdx = -1;
  for (let k = 0; k < p.children.length; k++) {
    const ch = p.children[k];
    if (ch.type === 'text') {
      const nl = ch.value.indexOf('\n');
      if (nl !== -1) { brIdx = k; lineText += ch.value.slice(0, nl); break; }
      lineText += ch.value;
    } else if (ch.type === 'break') {
      brIdx = k; break;
    } else {
      lineText += plainText(ch);
    }
  }
  const m = lineText.match(/^\s*\[!([a-zA-Z]+)\]([+-]?)[ \t]*([\s\S]*)$/);
  if (!m) return null;
  const key = m[1].toLowerCase();
  const base = TYPES[key] || TYPES.note;
  const cfg = { ...base, key: TYPES[key] ? key : 'note' };
  const fold = m[2] || null;
  const titleText = m[3] && m[3].trim() ? m[3].trim() : cfg.label;

  let rest = [];
  if (brIdx !== -1) {
    const nodeAtBr = p.children[brIdx];
    if (nodeAtBr.type === 'break') {
      rest = p.children.slice(brIdx + 1);
    } else if (nodeAtBr.type === 'text') {
      const nl = nodeAtBr.value.indexOf('\n');
      const tail = nodeAtBr.value.slice(nl + 1);
      rest = tail.trim() ? [{ type: 'text', value: tail.replace(/^[ \t]+/, '') }, ...p.children.slice(brIdx + 1)] : p.children.slice(brIdx + 1);
    }
  }
  return { cfg, fold, titleText, restInlineNodes: rest };
}

function plainText(n) {
  if (n.value) return String(n.value);
  if (Array.isArray(n.children)) return n.children.map(plainText).join('');
  return '';
}
