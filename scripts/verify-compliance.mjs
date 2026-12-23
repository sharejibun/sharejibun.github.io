import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const distDir = join(process.cwd(), 'dist');
const ALLOWED_KAKAO = 'https://open.kakao.com/o/sS7gZG2i';
const BANNED_REGEXES = [
  { label: '지분대출', re: /지분\s*대출/g },
  { label: '담보대출', re: /담보\s*대출/g },
  { label: '급전', re: /급전/g },
  { label: '융자', re: /융자/g },
  { label: '최고가 보장', re: /최고가\s*보장/g },
  { label: '무조건 100% 당일 매입', re: /무조건\s*100%\s*당일/g },
  { label: '시세대로 매입', re: /시세대로\s*매입/g },
  { label: '당일 100% 매입', re: /당일\s*100%\s*매입/g },
  { label: '제이옥션(구 브랜드명)', re: /제이옥션/g },
];

const errors = [];
const checks = [];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else {
      files.push(full);
    }
  }
  return files;
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
}

function readPngSize(buf) {
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

if (!existsSync(distDir)) {
  console.error('FAIL: dist/ directory not found. Run npm run build first.');
  process.exit(1);
}

const allFiles = await walk(distDir);
const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));
const rssFile = join(distDir, 'rss.xml');
const robotsFile = join(distDir, 'robots.txt');
const sitemapFlatFile = join(distDir, 'sitemap.xml');
const sitemapIndexFile = join(distDir, 'sitemap-index.xml');

if (htmlFiles.length === 0) errors.push('No HTML files generated in dist/.');

for (const reqFile of [
  { path: rssFile, name: 'rss.xml' },
  { path: robotsFile, name: 'robots.txt' },
  { path: sitemapFlatFile, name: 'sitemap.xml' },
  { path: sitemapIndexFile, name: 'sitemap-index.xml' },
]) {
  if (!existsSync(reqFile.path)) errors.push(`Missing required SEO file: ${reqFile.name}`);
}

if (existsSync(robotsFile)) {
  const robots = await readFile(robotsFile, 'utf8');
  if (!/User-agent:\s*Yeti/i.test(robots) || !/Allow:\s*\//i.test(robots)) {
    errors.push('robots.txt must explicitly allow Naver Yeti.');
  }
}

if (existsSync(rssFile)) {
  const rss = await readFile(rssFile, 'utf8');
  if (!rss.includes('<content:encoded>')) {
    errors.push('rss.xml must include full-body <content:encoded> items.');
  }
  for (const item of BANNED_REGEXES) {
    if (item.re.test(rss)) {
      errors.push(`Banned term "${item.label}" found in rss.xml`);
    }
    item.re.lastIndex = 0;
  }
}

// Check OG PNG dimensions (must be 1200x630)
for (const ogName of ['default.png', 'solo-sale.png', 'inherit-land.png']) {
  const ogPath = join(distDir, 'og', ogName);
  if (!existsSync(ogPath)) {
    errors.push(`Missing OG image: og/${ogName}`);
    continue;
  }
  const buf = await readFile(ogPath);
  const size = readPngSize(buf);
  if (!size || size.width !== 1200 || size.height !== 630) {
    errors.push(`Invalid OG dimensions for og/${ogName}: ${JSON.stringify(size)} (expected 1200x630)`);
  }
}

// Check every HTML file
for (const file of htmlFiles) {
  const rel = relative(distDir, file).replaceAll('\\', '/');
  const html = await readFile(file, 'utf8');
  const text = stripTags(html);

  // 1) Banned words across visible text + meta + JSON-LD
  for (const item of BANNED_REGEXES) {
    item.re.lastIndex = 0;
    if (item.re.test(text) || item.re.test(html)) {
      errors.push(`[${rel}] Banned term detected: ${item.label}`);
    }
  }

  // 2) Required identity & compliance notices
  for (const must of ['공유지분매입센터', '1688-0976', '직접 매입', ALLOWED_KAKAO]) {
    if (!html.includes(must)) {
      errors.push(`[${rel}] Missing required string: ${must}`);
    }
  }
  if (rel === 'index.html' || rel === 'privacy/index.html') {
    for (const must of ['비중개', '비대부']) {
      if (!html.includes(must)) {
        errors.push(`[${rel}] Missing required string: ${must}`);
      }
    }
  }

  // 3) Single Kakao openchat URL enforcement
  const kakaoMatches = html.match(/https?:\/\/open\.kakao\.com\/[^\s"'<>)]+/g) || [];
  for (const url of kakaoMatches) {
    if (url !== ALLOWED_KAKAO) {
      errors.push(`[${rel}] Unauthorized Kakao URL detected: ${url}`);
    }
  }

  // 4) Footer checks (no cross-site links, no CEO/business reg/address)
  const footerMatch = html.match(/<footer[\s\S]*?<\/footer>/i);
  if (!footerMatch) {
    errors.push(`[${rel}] Missing <footer> element.`);
  } else {
    const footer = footerMatch[0];
    if (/jiggyj744-ctrl\.github\.io/i.test(footer)) {
      errors.push(`[${rel}] Cross-site link to jiggyj744-ctrl.github.io found in footer.`);
    }
    const footerHrefs = [...footer.matchAll(/href="([^"]+)"/gi)].map((m) => m[1]);
    for (const href of footerHrefs) {
      const isExternal = /^https?:\/\//i.test(href);
      if (isExternal && href !== ALLOWED_KAKAO) {
        errors.push(`[${rel}] Disallowed external link in footer: ${href}`);
      }
    }
    if (/\b\d{3}-\d{2}-\d{5}\b/.test(footer) || /사업자등록번호|대표자명|법인등록번호|대표번호\s*1688-0976|공인중개사·중개업소/.test(footer)) {
      errors.push(`[${rel}] Footer contains removed corporate/disclaimer details.`);
    }
  }

  // 5) Privacy consent checkbox must default unchecked
  if (html.includes('id="privacyConsent"')) {
    const consentTag = html.match(/<input[^>]*id="privacyConsent"[^>]*>/i);
    if (!consentTag) {
      errors.push(`[${rel}] privacyConsent input tag malformed.`);
    } else if (/\bchecked\b/i.test(consentTag[0])) {
      errors.push(`[${rel}] privacyConsent checkbox must NOT be pre-checked.`);
    }
  }

  // 6) SEO head tags & structured data
  if (!rel.endsWith('404.html')) {
    for (const tagCheck of [
      { label: '<title>', ok: /<title>[^<]+<\/title>/i.test(html) },
      { label: 'meta description', ok: /<meta[^>]+name="description"[^>]+content="[^"]+"/i.test(html) },
      { label: 'canonical', ok: /<link[^>]+rel="canonical"[^>]+href="https:\/\/[^"]+"/i.test(html) },
      { label: 'og:image', ok: /<meta[^>]+property="og:image"[^>]+content="https:\/\/[^"]+\.png"/i.test(html) },
      { label: 'Organization JSON-LD', ok: /"@type"\s*:\s*"Organization"/i.test(html) },
      { label: 'BreadcrumbList JSON-LD', ok: /"@type"\s*:\s*"BreadcrumbList"/i.test(html) },
    ]) {
      if (!tagCheck.ok) errors.push(`[${rel}] Missing SEO requirement: ${tagCheck.label}`);
    }
  }

  if (rel.startsWith('guides/') && rel !== 'guides/index.html') {
    if (!/"@type"\s*:\s*"Article"/i.test(html)) {
      errors.push(`[${rel}] Guide article missing Article JSON-LD.`);
    }
  }
}

checks.push(`HTML files verified: ${htmlFiles.length}`);
checks.push(`Banned patterns checked: ${BANNED_REGEXES.length}`);
checks.push(`OG images checked: 3 (1200x630 PNG)`);

if (errors.length > 0) {
  console.error('\nCOMPLIANCE VERIFICATION FAILED:');
  for (const e of errors) console.error(' - ' + e);
  process.exit(1);
}

console.log('COMPLIANCE VERIFICATION PASSED:');
for (const c of checks) console.log(' - ' + c);
