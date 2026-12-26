import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const distDir = join(process.cwd(), 'dist');
const ALLOWED_KAKAO = 'https://open.kakao.com/o/sS7gZG2i';
const ALLOWED_SMS = 'https://blogsms.net/jigun';
const BANNED_REGEXES = [
  { label: '대출', re: /대출/g },
  { label: '급전', re: /급전/g },
  { label: '융자', re: /융자/g },
  { label: '최고가 보장/최고가', re: /최고가/g },
  { label: '100% 당일/당일 현금화', re: /100%\s*당일|당일\s*현금화|무조건\s*100%/g },
  { label: '과장·AI 번역투', re: /혁신적|완벽\s*해결|고민\s*끝/g },
  { label: '시세대로 매입', re: /시세대로\s*매입/g },
  { label: '구 브랜드명(제이옥션)', re: /제이옥션/g },
  { label: '제거된 전화/폼/Worker 참조', re: /1688-0976|tel:1688|jauction-lead-api|Cloudflare\s*D1|company_website/gi },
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

for (const reqFile of ['rss.xml', 'robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt']) {
  if (!existsSync(join(distDir, reqFile))) errors.push(`Missing required SEO/AEO file: ${reqFile}`);
}

if (existsSync(join(distDir, 'robots.txt'))) {
  const robots = await readFile(join(distDir, 'robots.txt'), 'utf8');
  for (const bot of ['Yeti', 'Googlebot', 'OAI-SearchBot', 'PerplexityBot', 'ClaudeBot', 'GPTBot']) {
    if (!new RegExp(`User-agent:\\s*${bot}`, 'i').test(robots)) {
      errors.push(`robots.txt must explicitly allow ${bot}.`);
    }
  }
  if (/sitemap-index\.xml/i.test(robots)) {
    errors.push('robots.txt must not reference deprecated sitemap-index.xml.');
  }
}

if (existsSync(join(distDir, 'rss.xml'))) {
  const rss = await readFile(join(distDir, 'rss.xml'), 'utf8');
  if (!rss.includes('<content:encoded>')) errors.push('rss.xml must include <content:encoded>.');
  if (/undefined/i.test(rss)) errors.push('rss.xml contains "undefined" string.');
  for (const item of BANNED_REGEXES) {
    item.re.lastIndex = 0;
    if (item.re.test(rss)) errors.push(`[rss.xml] Banned pattern: ${item.label}`);
  }
}

for (const llmsFile of ['llms.txt', 'llms-full.txt']) {
  const p = join(distDir, llmsFile);
  if (existsSync(p)) {
    const txt = await readFile(p, 'utf8');
    for (const item of BANNED_REGEXES) {
      item.re.lastIndex = 0;
      if (item.re.test(txt)) errors.push(`[${llmsFile}] Banned pattern: ${item.label}`);
    }
    if (!txt.includes('jibun-sale-documents-and-procedure')) {
      errors.push(`[${llmsFile}] Missing guide links.`);
    }
  }
}

for (const imgName of ['solo-transfer-structure.webp', 'seller-journey-map.webp', 'inherit-tax-map.webp']) {
  if (!existsSync(join(distDir, 'images', imgName))) {
    errors.push(`Missing editorial visual plate: images/${imgName}`);
  }
}
if (existsSync(join(distDir, 'images', 'office-architecture.webp'))) {
  errors.push('Old office-architecture.webp should be removed.');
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

  for (const must of ['공유지분매입센터', '직접 매입', '대부업', ALLOWED_KAKAO, ALLOWED_SMS, 'Pretendard', 'data-cta']) {
    if (!html.includes(must)) {
      errors.push(`[${rel}] Missing required token: ${must}`);
    }
  }

  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1Count !== 1) errors.push(`[${rel}] Expected exactly 1 <h1>, found ${h1Count}.`);

  const kakaoMatches = html.match(/https?:\/\/open\.kakao\.com\/[^\s"'<>)]+/g) || [];
  for (const url of kakaoMatches) {
    if (url !== ALLOWED_KAKAO) errors.push(`[${rel}] Unauthorized Kakao URL: ${url}`);
  }

  const footerMatch = html.match(/<footer[\s\S]*?<\/footer>/i);
  if (!footerMatch) {
    errors.push(`[${rel}] Missing <footer>.`);
  } else {
    const footer = footerMatch[0];
    if (/jiggyj744-ctrl\.github\.io/i.test(footer)) errors.push(`[${rel}] Cross-site link in footer.`);
    const footerHrefs = [...footer.matchAll(/href="([^"]+)"/gi)].map((m) => m[1]);
    for (const href of footerHrefs) {
      if (/^https?:\/\//i.test(href) && href !== ALLOWED_KAKAO && href !== ALLOWED_SMS) {
        errors.push(`[${rel}] Disallowed external link in footer: ${href}`);
      }
    }
    if (!footer.includes('개인정보처리방침')) errors.push(`[${rel}] Footer missing privacy link.`);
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
    const titleVal = html.match(/<title>([^<]+)<\/title>/i)?.[1] || '';
    const ogTitleVal = html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i)?.[1] || '';
    const descVal = html.match(/<meta[^>]+name="description"[^>]+content="([^"]+)"/i)?.[1] || '';
    const ogDescVal = html.match(/<meta[^>]+property="og:description"[^>]+content="([^"]+)"/i)?.[1] || '';
    if (titleVal.length > 40) errors.push(`[${rel}] <title> exceeds 40 chars (${titleVal.length}): ${titleVal}`);
    if (ogTitleVal.length > 40) errors.push(`[${rel}] og:title exceeds 40 chars (${ogTitleVal.length}): ${ogTitleVal}`);
    if (descVal.length > 80) errors.push(`[${rel}] description exceeds 80 chars (${descVal.length}): ${descVal}`);
    if (ogDescVal.length > 80) errors.push(`[${rel}] og:description exceeds 80 chars (${ogDescVal.length}): ${ogDescVal}`);
  }

  if (rel === 'index.html') {
    if (!/"@type"\s*:\s*"FAQPage"/i.test(html)) {
      errors.push(`[${rel}] Missing FAQPage JSON-LD.`);
    }
    if (!/"@type"\s*:\s*"SpeakableSpecification"/i.test(html)) {
      errors.push(`[${rel}] Missing SpeakableSpecification JSON-LD.`);
    }
    for (const kw of ['지분매매', '지분부동산', '공유지분']) {
      if (!text.includes(kw)) errors.push(`[${rel}] Body missing target keyword: ${kw}`);
    }
    if (!html.includes('class="aeo-bluf"')) {
      errors.push(`[${rel}] Missing .aeo-bluf summary block.`);
    }
    for (const leak of [
      '매도 전 3대 현실 대안',
      '리스크 할인 구조 안내',
      '우선 제안을 먼저',
      '최후 대안으로',
      'REVIEW CRITERIA',
      '2 CHANNELS ONLY',
      'KAKAO OPEN CHAT',
      '카카오톡 1:1',
    ]) {
      if (html.includes(leak)) {
        errors.push(`[${rel}] Removed reverse-selling phrase detected: ${leak}`);
      }
    }
  }
  if (rel.startsWith('guides/') && rel !== 'guides/index.html') {
    if (!/"@type"\s*:\s*"Article"/i.test(html)) errors.push(`[${rel}] Missing Article JSON-LD.`);
    if (!/"@type"\s*:\s*"FAQPage"/i.test(html)) errors.push(`[${rel}] Missing FAQPage JSON-LD.`);
    if (!/"@type"\s*:\s*"SpeakableSpecification"/i.test(html)) errors.push(`[${rel}] Missing SpeakableSpecification JSON-LD.`);
    if (!html.includes('class="aeo-bluf"')) errors.push(`[${rel}] Missing .aeo-bluf summary block.`);
  }
}

const guideHtmlFiles = htmlFiles.filter((f) => {
  const rel = relative(distDir, f).replaceAll('\\', '/');
  return rel.startsWith('guides/') && rel !== 'guides/index.html';
});
const guideParagraphs = [];
for (const gf of guideHtmlFiles) {
  const gHtml = await readFile(gf, 'utf8');
  const bodyMatch = gHtml.match(/<div class="article-body">([\s\S]*?)<\/div>\s*<div class="block-gap"/);
  if (bodyMatch) {
    for (const pm of bodyMatch[1].matchAll(/<p>([\s\S]*?)<\/p>/g)) {
      const pTxt = stripTags(pm[1]).trim();
      if (pTxt.length > 20) guideParagraphs.push(pTxt);
    }
  }
}
const uniqueGuideParagraphs = new Set(guideParagraphs);
const dupRatio = guideParagraphs.length ? (guideParagraphs.length - uniqueGuideParagraphs.size) / guideParagraphs.length : 0;
if (dupRatio >= 0.05) {
  errors.push(`Guide paragraph duplication ratio too high: ${(dupRatio * 100).toFixed(1)}%`);
}

if (errors.length > 0) {
  console.error('\nVERIFICATION FAILED:');
  for (const e of errors) console.error(' - ' + e);
  process.exit(1);
}

console.log('VERIFICATION PASSED (2-CHANNEL KAKAO + SMS ONLY):');
console.log(` - HTML files verified: ${htmlFiles.length}`);
console.log(` - CSS files verified (0 gradient/blur/bounce): ${cssFiles.length}`);
console.log(` - Banned patterns checked: ${BANNED_REGEXES.length}`);
console.log(' - OG images verified: 3 (1200x630 PNG)');
