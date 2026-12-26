export function withBase(path = '/'): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  if (!path || path === '/') return base ? `${base}/` : '/';
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}

export function withBaseUrl(href: string): string {
  if (!href) return withBase('/');
  if (/^(https?:)?\/\//.test(href) || href.startsWith('#') || href.startsWith('mailto:')) return href;
  return withBase(href);
}

export function formatDate(d?: Date | string): string {
  const date = d ? new Date(d) : new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function entryDate(entry: { data: { date?: Date }; id?: string }): Date {
  if (entry.data.date) return new Date(entry.data.date);
  return new Date();
}
