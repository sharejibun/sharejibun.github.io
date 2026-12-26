import { GUIDE_ARTICLES } from '@/data/guides';
import { absoluteUrl } from '@/config/site';

export async function GET() {
  const today = '2026-12-26';
  const urls = [
    { loc: absoluteUrl('/'), lastmod: today, priority: '1.0' },
    { loc: absoluteUrl('/guides/'), lastmod: today, priority: '0.8' },
    { loc: absoluteUrl('/privacy/'), lastmod: today, priority: '0.4' },
    ...GUIDE_ARTICLES.map((article) => ({
      loc: absoluteUrl(`/guides/${article.slug}/`),
      lastmod: article.updatedDate || article.pubDate,
      priority: '0.9',
    })),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
