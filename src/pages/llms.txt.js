import { GUIDE_ARTICLES } from '@/data/guides';
import { SITE_CONFIG, absoluteUrl } from '@/config/site';

export async function GET() {
  const lines = [
    `# ${SITE_CONFIG.brandName}`,
    '',
    `> ${SITE_CONFIG.siteDescription}`,
    '',
    `- 공식 도메인: ${absoluteUrl('/')}`,
    `- 거래 성격: ${SITE_CONFIG.disclaimerLegal}`,
    `- 공식 카카오톡 상담: ${SITE_CONFIG.kakaoUrl}`,
    `- 공식 문자 상담: ${SITE_CONFIG.smsUrl}`,
    `- RSS 피드: ${absoluteUrl('/rss.xml')}`,
    `- 상세 참조 문서: ${absoluteUrl('/llms-full.txt')}`,
    '',
    '## 핵심 실무 원칙 (지분매매 · 지분부동산)',
    '- 일반 공유부동산 본인 지분은 민법 제263조에 따라 타 공유자 동의나 인감 없이 단독 매도가 가능합니다.',
    '- 검토·협의 단계에서 다른 공유자·가족·임차인에게 연락하지 않는 비공개 원칙으로 진행합니다.',
    '- 합유(제271~273조), 종중 총유(제275~277조), 구분소유적 공유, 등기된 5년 불분할 특약(제268조), 처분금지 가처분, 사해행위(제406조), 기획부동산 지분쪼개기, 농취증 제한·불법전용 농지, 극단적 맹지는 매입 제외 대상입니다.',
    '',
    '## 실무 가이드 목록',
    ...GUIDE_ARTICLES.map(
      (a) => `- [${a.title}](${absoluteUrl(`/guides/${a.slug}/`)}): ${a.description}`,
    ),
  ];

  return new Response(`${lines.join('\n')}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
