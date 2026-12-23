import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const outDir = join(process.cwd(), 'public', 'og');
await mkdir(outDir, { recursive: true });

const fontFiles = [
  'C:\\Windows\\Fonts\\malgun.ttf',
  'C:\\Windows\\Fonts\\malgunbd.ttf',
].filter((f) => existsSync(f));

const cards = [
  {
    file: 'default.png',
    eyebrow: '주식회사 제이옥션 · 1688-0976',
    title1: '공유자 동의 없는 단독매도',
    title2: '상속·토지·임야 소수지분 매입',
    sub: '민법 제263조 · 비밀보장 · 2026년 5월 10일 이후 세무 요약 · 30초 무료 자가진단',
  },
  {
    file: 'solo-sale.png',
    eyebrow: '단독매도 · 비밀보장 안내',
    title1: '다른 공유자 동의 없이',
    title2: '내 지분만 합법적으로 매도',
    sub: '제263~268조 비교 · 5대 매입 제외 필터 · 30일 실거래가 신고·동시이행 절차',
  },
  {
    file: 'inherit-land.png',
    eyebrow: '상속지분 · 토지 · 임야 세무 가이드',
    title1: '2026년 5월 10일 이후',
    title2: '소수지분 세무·적격성 핵심 정리',
    sub: '취득세·양도세·종부세 별도 판정 · 비사업용(+10%p) 제외 3축 · 4대 불가 필터',
  },
];

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function buildSvg(card) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0B201B"/>
      <stop offset="55%" stop-color="#11322A"/>
      <stop offset="100%" stop-color="#1A453A"/>
    </linearGradient>
    <radialGradient id="glow" cx="88%" cy="18%" r="45%">
      <stop offset="0%" stop-color="#D5B27A" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#D5B27A" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="44" y="44" width="1112" height="542" rx="26" fill="none" stroke="#C8A46B" stroke-opacity="0.35" stroke-width="2"/>
  <rect x="88" y="102" width="380" height="48" rx="24" fill="#D5B27A" fill-opacity="0.16" stroke="#D5B27A" stroke-opacity="0.55" stroke-width="1.5"/>
  <text x="114" y="134" font-family="Malgun Gothic, sans-serif" font-size="22" font-weight="700" fill="#E3C492">${escapeXml(card.eyebrow)}</text>
  <text x="88" y="256" font-family="Malgun Gothic, sans-serif" font-size="64" font-weight="700" fill="#F7F4EE">${escapeXml(card.title1)}</text>
  <text x="88" y="344" font-family="Malgun Gothic, sans-serif" font-size="64" font-weight="700" fill="#D5B27A">${escapeXml(card.title2)}</text>
  <line x1="88" y1="398" x2="260" y2="398" stroke="#C8A46B" stroke-width="4" stroke-linecap="round"/>
  <text x="88" y="454" font-family="Malgun Gothic, sans-serif" font-size="25" font-weight="400" fill="#C9D4CF">${escapeXml(card.sub)}</text>
  <rect x="88" y="504" width="236" height="42" rx="8" fill="#FEE500"/>
  <text x="206" y="532" text-anchor="middle" font-family="Malgun Gothic, sans-serif" font-size="20" font-weight="700" fill="#191919">30초 적격 자가진단</text>
  <text x="352" y="532" font-family="Malgun Gothic, sans-serif" font-size="20" font-weight="700" fill="#E3C492">비중개 · 비대부 직접 매입 법인</text>
  <text x="1112" y="532" text-anchor="end" font-family="Malgun Gothic, sans-serif" font-size="20" font-weight="400" fill="#9BB0A7">sharejibun.github.io</text>
</svg>`;
}

for (const card of cards) {
  const svg = buildSvg(card);
  const resvg = new Resvg(svg, {
    font: {
      fontFiles,
      loadSystemFonts: true,
      defaultFontFamily: 'Malgun Gothic',
    },
    fitTo: {
      mode: 'width',
      value: 1200,
    },
  });
  const rendered = resvg.render();
  const pngBuffer = rendered.asPng();
  await writeFile(join(outDir, card.file), pngBuffer);
  console.log(`Generated ${card.file}: ${rendered.width}x${rendered.height} (${pngBuffer.length} bytes)`);
}
