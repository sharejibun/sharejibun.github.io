export const SITE_CONFIG = {
  companyName: '주식회사 제이옥션',
  brandShort: '제이옥션 지분매입',
  siteTitle: '공유지분 단독매도·상속·토지·임야 소수지분 직접 매입 | 주식회사 제이옥션',
  siteDescription:
    '공유자 동의 없는 단독매도(민법 제263조)·비밀보장 절차와 2026년 5월 10일 이후 공동상속주택·토지·임야 소수지분 세무·적격성 기준을 한눈에 확인하고 30초 무료 자가진단으로 오픈채팅 검토를 받아보세요.',
  siteUrl: (import.meta.env.SITE || 'https://sharejibun.github.io').replace(/\/$/, ''),
  phoneDisplay: '1688-0976',
  phoneHref: 'tel:1688-0976',
  kakaoUrl: 'https://open.kakao.com/o/sS7gZG2i',
  taxReferenceDate: '2026년 5월 10일',
  disclaimerShort:
    '주식회사 제이옥션은 자체 자금으로 공유지분을 직접 매입하는 법인이며, 공인중개사·중개업소 및 대부업·알선·금융기관이 아닙니다.',
  disclaimerTax:
    '본 페이지의 세무·법령 요약은 일반 정보 제공 목적이며 개별 과세·소송 결과는 사실관계에 따라 달라질 수 있습니다. 계약·신고 전 반드시 세무사·법무사·변호사 등 전문가의 최종 확인을 거치시기 바랍니다.',
  privacyItems: [
    {
      label: '수집·이용 목적',
      value: '공유지분 매입 적격성 예비 검토 및 고객이 요청한 카카오톡·전화 상담 응대',
    },
    {
      label: '수집 항목',
      value: '필수: 선호 연락 수단 및 연락처(또는 카톡 닉네임), 물건 소재지(시·군·구 수준), 대략 지분율 / 선택: 공유자 수·분쟁 여부, 상속등기·개시 시기, 상담 메모 (주민등록번호·신용정보 입력 금지)',
    },
    {
      label: '보유 및 이용 기간',
      value: '웹사이트 서버·DB에는 일절 저장하지 않으며 브라우저 내 클립보드 복사 후 즉시 휘발됩니다. 고객이 카카오톡 오픈채팅으로 직접 전송한 내용에 한해 상담 목적 달성 또는 삭제 요청 시까지 보관 후 파기합니다.',
    },
    {
      label: '동의 거부권 및 불이익',
      value: '개인정보 수집·이용에 대한 동의를 거부할 권리가 있습니다. 다만 필수 항목 동의 거부 시 2단계 입력 요약 복사 및 오픈채팅 상담 연결 이용이 제한될 수 있으며, 대표번호(1688-0976)로 기본 안내를 받으실 수 있습니다.',
    },
  ],
  bannedPatterns: [
    '지분\\s*대출',
    '담보\\s*대출',
    '급전',
    '융자',
    '최고가\\s*보장',
    '무조건\\s*100%\\s*당일',
    '시세대로\\s*매입',
    '당일\\s*100%\\s*매입',
    '100%\\s*당일\\s*지급',
  ],
} as const;

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  if (/^(https?:|tel:|mailto:|#)/.test(path)) return path;
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export function absoluteUrl(path: string): string {
  const normalizedPath = withBase(path);
  return `${SITE_CONFIG.siteUrl}${normalizedPath.startsWith('/') ? normalizedPath : `/${normalizedPath}`}`;
}
