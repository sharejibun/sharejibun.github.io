import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const distDir = join(process.cwd(), 'dist');
const ALLOWED_KAKAO = 'https://open.kakao.com/o/sS7gZG2i';
const BANNED_REGEXES = [
  { label: '대출', re: /대출/g },
  { label: '급전', re: /급전/g },
  { label: '융자', re: /융자/g },
  { label: '최고가 보장/최고가', re: /최고가/g },
  { label: '100% 당일/당일 현금화', re: /100%\s*당일|당일\s*현금화|무조건\s*100%/g },
  { label: '과장·AI 번역투(혁신적/완벽 해결/고민 끝)', re: /혁신적|완벽\s*해결|고민\s*끝/g },
  { label: '시세대로 매입', re: /시세대로\s*매입/g },
  { label: '구 브랜드명(제이옥션)', re: /제이옥션/g },
  { label: '장식 이모지', re: /[✓✅🔥💡📞👉⭐🎯🚀✨🎉💯]/g },
];

const errors = [];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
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
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

if (!existsSync(distDir)) {
  console.error('FAIL: dist/ directory not found.');
  process.exit(1);
}

const allFiles = await walk(distDir);
const htmlFiles = allFiles.filter((f) => {
  if (!f.endsWith('.html')) return false;
  const rel = relative(distDir, f).replaceAll('\\', '/');
  return !/^(naver|google)[a-f0-9]+\.html$/i.test(rel);
});
const cssFiles = allFiles.filter((f) => f.endsWith('.css'));

// Anti-AI CSS slop gate
for (const cssFile of cssFiles) {
  const rel = relative(distDir, cssFile).replaceAll('\\', '/');
  const css = await readFile(cssFile, 'utf8');
  if (/linear-gradient|radial-gradient|conic-gradient|backdrop-filter|bg-clip-text/i.test(css)) {
    errors.push(`[${rel}] Anti-AI violation: gradient or backdrop-filter found in CSS.`);
  }
  if (/translateY\(/i.test(css)) {
    errors.push(`[${rel}] Anti-AI violation: hover bounce translateY found in CSS.`);
  }
}

for (const reqFile of ['rss.xml', 'robots.txt', 'sitemap.xml', 'sitemap-index.xml']) {
  if (!existsSync(join(distDir, reqFile))) errors.push(`Missing required SEO file: ${reqFile}`);
}

if (existsSync(join(distDir, 'robots.txt'))) {
  const robots = await readFile(join(distDir, 'robots.txt'), 'utf8');
  if (!/User-agent:\s*Yeti/i.test(robots) || !/User-agent:\s*Googlebot/i.test(robots)) {
    errors.push('robots.txt must allow both Naver Yeti and Googlebot.');
  }
}

if (existsSync(join(distDir, 'rss.xml'))) {
  const rss = await readFile(join(distDir, 'rss.xml'), 'utf8');
  if (!rss.includes('<content:encoded>')) errors.push('rss.xml must include <content:encoded>.');
  for (const item of BANNED_REGEXES) {
    item.re.lastIndex = 0;
    if (item.re.test(rss)) errors.push(`[rss.xml] Banned pattern: ${item.label}`);
  }
}

for (const ogName of ['default.png', 'solo-sale.png', 'inherit-land.png']) {
  const ogPath = join(distDir, 'og', ogName);
  if (!existsSync(ogPath)) {
    errors.push(`Missing OG image: og/${ogName}`);
    continue;
  }
  const size = readPngSize(await readFile(ogPath));
  if (!size || size.width !== 1200 || size.height !== 630) {
    errors.push(`Invalid OG dimensions for og/${ogName}: ${JSON.stringify(size)}`);
  }
}

for (const file of htmlFiles) {
  const rel = relative(distDir, file).replaceAll('\\', '/');
  const html = await readFile(file, 'utf8');
  const text = stripTags(html);

  for (const item of BANNED_REGEXES) {
    item.re.lastIndex = 0;
    if (item.re.test(text) || item.re.test(html)) {
      errors.push(`[${rel}] Banned pattern detected: ${item.label}`);
    }
  }

  for (const must of ['공유지분매입센터', '1688-0976', '직접 매입', '대부업', ALLOWED_KAKAO, 'Pretendard', 'data-cta']) {
    if (!html.includes(must)) {
      errors.push(`[${rel}] Missing required token: ${must}`);
    }
  }

  // Ensure single H1
  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1Count !== 1) errors.push(`[${rel}] Expected exactly 1 <h1>, found ${h1Count}.`);

  // Ensure single Kakao URL
  const kakaoMatches = html.match(/https?:\/\/open\.kakao\.com\/[^\s"'<>)]+/g) || [];
  for (const url of kakaoMatches) {
    if (url !== ALLOWED_KAKAO) errors.push(`[${rel}] Unauthorized Kakao URL: ${url}`);
  }

  // Footer checks
  const footerMatch = html.match(/<footer[\s\S]*?<\/footer>/i);
  if (!footerMatch) {
    errors.push(`[${rel}] Missing <footer>.`);
  } else {
    const footer = footerMatch[0];
    if (/jiggyj744-ctrl\.github\.io/i.test(footer)) {
      errors.push(`[${rel}] Cross-site link found in footer.`);
    }
    const footerHrefs = [...footer.matchAll(/href="([^"]+)"/gi)].map((m) => m[1]);
    for (const href of footerHrefs) {
      if (/^https?:\/\//i.test(href) && href !== ALLOWED_KAKAO) {
        errors.push(`[${rel}] Disallowed external link in footer: ${href}`);
      }
    }
    if (!footer.includes('개인정보처리방침')) {
      errors.push(`[${rel}] Footer missing privacy policy link.`);
    }
  }

  // Privacy consent must default unchecked
  if (html.includes('id="privacyConsent"')) {
    const tag = html.match(/<input[^>]*id="privacyConsent"[^>]*>/i);
    if (!tag || /\bchecked\b/i.test(tag[0])) {
      errors.push(`[${rel}] privacyConsent must NOT be pre-checked.`);
    }
  }

  if (!rel.endsWith('404.html')) {
    for (const chk of [
      { label: 'title', ok: /<title>[^<]+<\/title>/i.test(html) },
      { label: 'description', ok: /<meta[^>]+name="description"[^>]+content="[^"]+"/i.test(html) },
      { label: 'canonical', ok: /<link[^>]+rel="canonical"[^>]+href="https:\/\/[^"]+"/i.test(html) },
      { label: 'og:image', ok: /<meta[^>]+property="og:image"[^>]+content="https:\/\/[^"]+\.png"/i.test(html) },
      { label: 'Organization JSON-LD', ok: /"@type"\s*:\s*"Organization"/i.test(html) },
      { label: 'BreadcrumbList JSON-LD', ok: /"@type"\s*:\s*"BreadcrumbList"/i.test(html) },
    ]) {
      if (!chk.ok) errors.push(`[${rel}] Missing SEO tag: ${chk.label}`);
    }
  }

  if (rel === 'index.html' && !/"@type"\s*:\s*"FAQPage"/i.test(html)) {
    errors.push(`[${rel}] Missing FAQPage JSON-LD.`);
  }
  if (rel.startsWith('guides/') && rel !== 'guides/index.html' && !/"@type"\s*:\s*"Article"/i.test(html)) {
    errors.push(`[${rel}] Missing Article JSON-LD.`);
  }
}

if (errors.length > 0) {
  console.error('\nANTI-AI & COMPLIANCE VERIFICATION FAILED:');
  for (const e of errors) console.error(' - ' + e);
  process.exit(1);
}

console.log('ANTI-AI & COMPLIANCE VERIFICATION PASSED:');
console.log(` - HTML files verified: ${htmlFiles.length}`);
console.log(` - CSS files verified (0 gradient/blur/bounce): ${cssFiles.length}`);
console.log(` - Banned patterns checked: ${BANNED_REGEXES.length}`);
console.log(' - OG images verified: 3 (1200x630 PNG)');
