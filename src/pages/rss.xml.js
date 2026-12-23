import rss from '@astrojs/rss';
import { marked } from 'marked';
import { GUIDE_ARTICLES } from '@/data/guides';
import { SITE_CONFIG, absoluteUrl } from '@/config/site';

export async function GET(context) {
  const items = await Promise.all(
    GUIDE_ARTICLES.map(async (article) => ({
      title: article.title,
      pubDate: new Date(`${article.pubDate}T09:00:00+09:00`),
      description: article.description,
      link: absoluteUrl(`/guides/${article.slug}/`),
      categories: [article.category, ...article.keywords],
      content: await marked.parse(article.bodyMarkdown),
    })),
  );

  return rss({
    title: `${SITE_CONFIG.companyName} | 단독매도·상속·토지 실무 가이드`,
    description: SITE_CONFIG.siteDescription,
    site: context.site || `${SITE_CONFIG.siteUrl}/`,
    items,
    customData: '<language>ko-kr</language>',
  });
}
