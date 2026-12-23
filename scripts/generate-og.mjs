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
    label: '01  |  공유지분매입센터  ·  카톡 · 문자 비공개 검토',
    title1: '공유자 동의 없는 단독매도',
    title2: '상속·토지·임야 소수지분 매입 검토',
    sub: '민법 제263조 원칙 · 비밀유지 절차 · 2026년 5월 10일 이후 세무 기준 요약',
    tag: '비대부 · 비중개 직접 매입 검토',
  },
  {
    file: 'solo-sale.png',
    label: '02  |  단독매도 · 비밀보장 실무 기준',
    title1: '타 공유자 동의 없이 진행하는',
    title2: '본인 지분 단독 처분과 4단계 절차',
    sub: '민법 제263~268조 비교 · 제외 5대 필터 · 30일 실거래가 신고 및 동시이행',
    tag: '타 공유자 미연락 비공개 검토',
  },
  {
    file: 'inherit-land.png',
    label: '03  |  상속지분 · 토지 · 임야 세무 요약',
    title1: '2026년 5월 10일 이후',
    title2: '공동상속 소수지분 세무·적격성 기준',
    sub: '취득세·양도세·종부세 별도 판정 · 비사업용 제외 3축 · 매입 불가 4대 필터',
    tag: '세무사 최종 확인 필수 안내',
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

// Flat institutional document style: zero gradients, zero glow, sharp 1px rules
function buildSvg(card) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#FFFFFF"/>
  <rect x="0" y="0" width="1200" height="14" fill="#162B49"/>
  <rect x="0" y="544" width="1200" height="86" fill="#F7F6F3"/>
  <line x1="0" y1="544" x2="1200" y2="544" stroke="#E2E0D8" stroke-width="2"/>
  <rect x="76" y="76" width="1048" height="416" fill="none" stroke="#E2E0D8" stroke-width="1.5"/>
  <rect x="76" y="76" width="6" height="416" fill="#162B49"/>
  <text x="120" y="148" font-family="Malgun Gothic, sans-serif" font-size="22" font-weight="700" fill="#8A6D3B">${escapeXml(card.label)}</text>
  <line x1="120" y1="170" x2="460" y2="170" stroke="#8A6D3B" stroke-width="1.5"/>
  <text x="120" y="274" font-family="Malgun Gothic, sans-serif" font-size="56" font-weight="700" fill="#181A1D">${escapeXml(card.title1)}</text>
  <text x="120" y="352" font-family="Malgun Gothic, sans-serif" font-size="56" font-weight="700" fill="#162B49">${escapeXml(card.title2)}</text>
  <text x="120" y="424" font-family="Malgun Gothic, sans-serif" font-size="24" font-weight="400" fill="#4E5660">${escapeXml(card.sub)}</text>
  <text x="76" y="596" font-family="Malgun Gothic, sans-serif" font-size="21" font-weight="700" fill="#162B49">${escapeXml(card.tag)}</text>
  <text x="1124" y="596" text-anchor="end" font-family="Malgun Gothic, sans-serif" font-size="21" font-weight="400" fill="#767E87">sharejibun.github.io</text>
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
