import rss from '@astrojs/rss';
import { marked } from 'marked';
import { GUIDE_ARTICLES } from '@/data/guides';
import { SITE_CONFIG, absoluteUrl } from '@/config/site';

export async function GET(context) {
  const items = await Promise.all(
    GUIDE_ARTICLES.map(async (article) => {
      const blufHtml = article.bluf
        ? `<p><strong>핵심 요약:</strong> ${article.bluf}</p>`
        : '';
      return {
        title: article.title,
        pubDate: new Date(`${article.updatedDate || article.pubDate}T09:00:00+09:00`),
        description: article.description,
        link: absoluteUrl(`/guides/${article.slug}/`),
        categories: [article.category, ...article.keywords],
        content: `${blufHtml}${await marked.parse(article.bodyMarkdown)}`,
      };
    }),
  );

  return rss({
    title: `지분매매 · 공유지분 매입 실무 가이드 | ${SITE_CONFIG.brandName}`,
    description: SITE_CONFIG.siteDescription,
    site: context.site || `${SITE_CONFIG.siteUrl}/`,
    items,
    customData: '<language>ko-kr</language>',
  });
}
