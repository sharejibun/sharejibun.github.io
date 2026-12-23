export const SITE_CONFIG = {
  /** 상호 (법인명 변경 시 이곳만 수정) */
  brandName: '공유지분매입센터',
  brandSub: '공유지분 직접 매입 실무 검토',
  siteTitle: '공유지분 단독매도·상속·토지·임야 소수지분 직접 매입 검토 | 공유지분매입센터',
  siteDescription:
    '공유자 동의 없는 단독매도(민법 제263조)와 2026년 5월 10일 이후 공동상속주택·토지·임야 소수지분 세무·적격성 기준을 정리했습니다. 2단계 간편 접수로 1차 매입 가능 여부를 비공개로 검토받으실 수 있습니다.',
  siteUrl: (import.meta.env.SITE || 'https://sharejibun.github.io').replace(/\/$/, ''),

  /** 즉시 상담 채널 단일 상수 (추후 교체 시 이곳만 수정) */
  phoneDisplay: '1688-0976',
  phoneHref: 'tel:1688-0976',
  // 카카오톡 오픈채팅 또는 비즈니스 채널 /chat URL
  kakaoUrl: 'https://open.kakao.com/o/sS7gZG2i',

  /**
   * 기존 jiggyj744-ctrl.github.io 와 동일한 Cloudflare Worker + D1 + 이메일 알림 파이프라인
   * (주의: Cloudflare Dashboard > jauction-lead-api > ALLOWED_ORIGINS 에
   *  https://sharejibun.github.io 추가 필요)
   */
  formEndpoint: 'https://jauction-lead-api.jiggyj.workers.dev/lead',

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
      value: '공유지분 매입 가능성 1차 검토 및 상담 회신',
    },
    {
      label: '수집 항목',
      value:
        '[필수] 연락처, 부동산 주소(지번/단지명) 또는 사건번호, 물건/상황 유형 / [선택] 성함(또는 별칭), 보유 지분율, 연락 희망 방식, 간단 메모 / [자동 수집] 접속 유입 주소, 단방향 암호화 IP 해시, 브라우저 정보 (주민등록번호·계좌번호·신용정보 입력 금지)',
    },
    {
      label: '보유 및 이용 기간',
      value:
        'Cloudflare D1 보안 저장소 및 상담 메일함에 접수일로부터 1년 보관하거나, 상담 종료·파기 요청 시 지체 없이 파기합니다.',
    },
    {
      label: '동의 거부 권리 및 불이익',
      value:
        '동의를 거부할 권리가 있습니다. 다만 필수 항목 미동의 시 간편 상담 접수 및 요약 복사 연결이 제한될 수 있으며, 대표번호(1688-0976)로 기본 안내를 받으실 수 있습니다.',
    },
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
