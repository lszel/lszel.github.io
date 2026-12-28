import { getCollection } from 'astro:content';

export async function getPublishedArticles() {
  const articles = await getCollection('articles', entry => entry.data.draft === false);
  return articles.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
