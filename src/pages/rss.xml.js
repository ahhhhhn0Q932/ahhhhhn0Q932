import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { withBase } from '../utils/path';

export async function GET(context) {
  const posts = await getCollection('blog');
  return rss({
    title: 'ahhhhhhn 的文章',
    description: '个人博客文章更新',
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date || new Date(),
      description: post.data.description || '',
      link: withBase(`/blog/${post.id}/`),
    })),
  });
}
