export const SITE_CONFIG = {
  /** 상호 (법인명 변경 시 이곳만 수정) */
  brandName: '공유지분매입센터',
  brandSub: '공유지분 직접 매입 실무 검토',
  siteTitle: '공유지분 단독매도·상속·토지·임야 소수지분 직접 매입 검토 | 공유지분매입센터',
  siteDescription:
    '공유자 동의 없는 단독매도(민법 제263조)와 2026년 5월 10일 이후 공동상속주택·토지·임야 소수지분 세무·적격성 기준을 정리했습니다. 카카오톡과 문자 상담으로 1차 매입 가능 여부를 비공개로 검토받으실 수 있습니다.',
  siteUrl: (import.meta.env.SITE || 'https://sharejibun.github.io').replace(/\/$/, ''),

  /** 공식 상담 채널 단일 상수 (카카오톡 + 문자 상담 전용) */
  kakaoUrl: 'https://open.kakao.com/o/sS7gZG2i',
  smsUrl: 'https://blogsms.net/jigun',

  /**
   * 전환 추적 ID (선택 입력)
   * - GA4 측정 ID 예: 'G-XXXXXXXXXX'
   * - 네이버 애널리틱스 ID 예: 's_xxxxxxxxxxxx'
   */
  ga4MeasurementId: '',
  naverAnalyticsId: '',

  taxReferenceDate: '2026년 5월 10일',

  /**
   * 대부업법·공인중개사법·표시광고법 준수 문구
   * (주의: 금지 키워드 0건 기준 유지를 위해 여신·금융 알선 미취급으로 표현)
   */
  disclaimerLegal:
    '본 사이트는 대부업·여신·금융 알선을 취급하지 않으며, 부동산 중개(알선)가 아닌 자체 자금 공유지분 직접 매입 검토 안내를 목적으로 합니다.',
  disclaimerTax:
    '본 페이지의 세무·법령 요약은 일반 정보 제공 목적이며 개별 과세·소송 결과는 사실관계에 따라 달라질 수 있습니다. 계약·신고 전 반드시 세무사·법무사·변호사 등 전문가의 최종 확인을 거치시기 바랍니다.',

  /** 개인정보보호법 제15조 제2항 4대 필수 고지 */
  privacyItems: [
    {
      label: '수집·이용 목적',
      value: '공유지분 매입 가능성 1차 검토 및 고객이 요청한 카카오톡·문자 상담 회신',
    },
    {
      label: '수집 항목',
      value:
        '카카오톡·문자 상담 시 고객이 직접 전달한 연락처(또는 카톡 닉네임), 부동산 주소/사건번호, 지분율·상담 메모 (주민등록번호·계좌번호·신용정보 기재 금지)',
    },
    {
      label: '보유 및 이용 기간',
      value:
        '본 웹사이트 자체 서버나 별도 입력 폼에는 개인정보를 수집·저장하지 않습니다. 카카오톡 또는 문자로 직접 전달된 내역은 상담 목적 달성(최대 1년) 또는 삭제 요청 시 지체 없이 파기합니다.',
    },
    {
      label: '동의 거부 권리 및 불이익',
      value:
        '정보 제공을 거부할 권리가 있으며, 상담 진행에 필요한 최소 정보(소재지 또는 사건번호 등) 미제공 시 1차 검토 안내가 제한될 수 있습니다.',
    },
  ],
} as const;

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  if (/^(https?:|mailto:|#)/.test(path)) return path;
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export function absoluteUrl(path: string): string {
  const normalizedPath = withBase(path);
  return `${SITE_CONFIG.siteUrl}${normalizedPath.startsWith('/') ? normalizedPath : `/${normalizedPath}`}`;
}
