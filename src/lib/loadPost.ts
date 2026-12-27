import articles from 'virtual:articles';
import { posts } from '@/data/posts.generated';

export async function loadPost(slug?: string) {
  const post = posts.find(item => item.contentKey === slug);
  if (!post) return null;

  const read = articles[`/src/posts/${post.contentKey}.md`];
  if (!read) return null;
  try {
    return { post, article: await read() };
  } catch {
    return null;
  }
}
