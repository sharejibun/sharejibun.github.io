import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

const outDir = join(process.cwd(), 'public', 'images');
await mkdir(outDir, { recursive: true });

const fontFiles = [
  'C:\\Windows\\Fonts\\malgun.ttf',
  'C:\\Windows\\Fonts\\malgunbd.ttf',
].filter((f) => existsSync(f));

const FONT = 'Malgun Gothic, sans-serif';

function renderSvgToWebp(svg, outPath) {
  const resvg = new Resvg(svg, {
    font: {
      fontFiles,
      loadSystemFonts: true,
      defaultFontFamily: 'Malgun Gothic',
    },
    fitTo: { mode: 'width', value: 1600 },
  });
  const pngBuffer = resvg.render().asPng();
  return sharp(pngBuffer).webp({ quality: 90 }).toFile(outPath);
}

// 1. 공유지분 비공개 단독 이전 구조도 (1600x900)
const svgSoloTransfer = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
  <rect width="1600" height="900" fill="#FFFFFF"/>
  <rect x="0" y="0" width="1600" height="8" fill="#162B49"/>
  <rect x="2" y="2" width="1596" height="896" fill="none" stroke="#E2E0D8" stroke-width="2"/>

  <!-- Header -->
  <text x="72" y="76" font-family="${FONT}" font-size="20" font-weight="700" fill="#8A6D3B">실무 구조도 01  ·  민법 제263조</text>
  <text x="72" y="128" font-family="${FONT}" font-size="40" font-weight="700" fill="#181A1D">타 공유자 동의 없이 진행하는 지분 단독 이전 구조</text>
  <line x1="72" y1="158" x2="1528" y2="158" stroke="#E2E0D8" stroke-width="2"/>

  <!-- Column 1: Shared Property Parcel -->
  <rect x="72" y="204" width="410" height="546" rx="6" fill="#F7F6F3" stroke="#C9C5BA" stroke-width="1.5"/>
  <text x="104" y="252" font-family="${FONT}" font-size="22" font-weight="700" fill="#181A1D">공유부동산 지분 구성 (예시)</text>
  <text x="104" y="284" font-family="${FONT}" font-size="18" fill="#4E5660">아파트 · 빌라 · 상가 · 토지 · 임야</text>

  <!-- Parcel diagram -->
  <rect x="104" y="316" width="346" height="176" rx="4" fill="#162B49"/>
  <text x="132" y="366" font-family="${FONT}" font-size="18" font-weight="700" fill="#D4BE92">처분 대상</text>
  <text x="132" y="408" font-family="${FONT}" font-size="30" font-weight="700" fill="#FFFFFF">본인 지분 (1/N)</text>
  <text x="128" y="448" font-family="${FONT}" font-size="16" fill="#D5DCE4">본인 의사 · 본인 서류만으로 단독 매매</text>

  <line x1="104" y1="514" x2="450" y2="514" stroke="#8A6D3B" stroke-width="2" stroke-dasharray="8 6"/>
  <rect x="176" y="498" width="202" height="32" rx="4" fill="#F4F1EA" stroke="#8A6D3B" stroke-width="1"/>
  <text x="277" y="520" text-anchor="middle" font-family="${FONT}" font-size="16" font-weight="700" fill="#8A6D3B">타 공유자 미연락 경계</text>

  <rect x="104" y="544" width="166" height="170" rx="4" fill="#EAE7DF" stroke="#C9C5BA" stroke-width="1"/>
  <text x="187" y="616" text-anchor="middle" font-family="${FONT}" font-size="22" font-weight="700" fill="#4E5660">타 공유자 A</text>
  <text x="187" y="652" text-anchor="middle" font-family="${FONT}" font-size="17" fill="#767E87">동의서 불필요</text>
  <text x="187" y="678" text-anchor="middle" font-family="${FONT}" font-size="17" fill="#767E87">연락 없음</text>

  <rect x="284" y="544" width="166" height="170" rx="4" fill="#EAE7DF" stroke="#C9C5BA" stroke-width="1"/>
  <text x="367" y="616" text-anchor="middle" font-family="${FONT}" font-size="22" font-weight="700" fill="#4E5660">타 공유자 B</text>
  <text x="367" y="652" text-anchor="middle" font-family="${FONT}" font-size="17" fill="#767E87">인감 불필요</text>
  <text x="367" y="678" text-anchor="middle" font-family="${FONT}" font-size="17" fill="#767E87">권리 변동 없음</text>

  <!-- Arrow 1 -->
  <line x1="496" y1="404" x2="554" y2="404" stroke="#162B49" stroke-width="3"/>
  <polygon points="554,394 574,404 554,414" fill="#162B49"/>

  <!-- Column 2: Process -->
  <rect x="588" y="204" width="460" height="546" rx="6" fill="#FFFFFF" stroke="#162B49" stroke-width="2"/>
  <rect x="588" y="204" width="460" height="58" rx="4" fill="#162B49"/>
  <text x="620" y="241" font-family="${FONT}" font-size="21" font-weight="700" fill="#FFFFFF">비공개 단독 진행 3단계</text>

  <text x="620" y="314" font-family="${FONT}" font-size="18" font-weight="700" fill="#8A6D3B">01</text>
  <text x="658" y="314" font-family="${FONT}" font-size="23" font-weight="700" fill="#181A1D">공적장부 자체 검토</text>
  <text x="658" y="348" font-family="${FONT}" font-size="18" fill="#4E5660">주소 · 지분율만으로 등기 · 권리 확인</text>
  <text x="658" y="376" font-family="${FONT}" font-size="17" fill="#767E87">타 공유자 · 가족 · 임차인 일절 미연락</text>
  <line x1="620" y1="412" x2="1016" y2="412" stroke="#E2E0D8" stroke-width="1.5"/>

  <text x="620" y="464" font-family="${FONT}" font-size="18" font-weight="700" fill="#8A6D3B">02</text>
  <text x="658" y="464" font-family="${FONT}" font-size="23" font-weight="700" fill="#181A1D">조건 서면 안내 및 계약</text>
  <text x="658" y="498" font-family="${FONT}" font-size="18" fill="#4E5660">매입 가능 여부 · 조건을 서면 제시</text>
  <text x="658" y="526" font-family="${FONT}" font-size="17" fill="#767E87">본인 신분증 · 매도용 인감만 준비</text>
  <line x1="620" y1="562" x2="1016" y2="562" stroke="#E2E0D8" stroke-width="1.5"/>

  <text x="620" y="614" font-family="${FONT}" font-size="18" font-weight="700" fill="#8A6D3B">03</text>
  <text x="658" y="614" font-family="${FONT}" font-size="23" font-weight="700" fill="#181A1D">잔금 지급 · 이전 동시 이행</text>
  <text x="658" y="648" font-family="${FONT}" font-size="18" fill="#4E5660">지정 법무사 입회 · 등기 접수 동시 완료</text>
  <text x="658" y="676" font-family="${FONT}" font-size="17" fill="#767E87">계약일 30일 이내 실거래가 신고</text>

  <!-- Arrow 2 -->
  <line x1="1062" y1="404" x2="1120" y2="404" stroke="#162B49" stroke-width="3"/>
  <polygon points="1120,394 1140,404 1120,414" fill="#162B49"/>

  <!-- Column 3: Result -->
  <rect x="1154" y="204" width="374" height="546" rx="6" fill="#F7F6F3" stroke="#C9C5BA" stroke-width="1.5"/>
  <rect x="1154" y="204" width="374" height="6" fill="#8A6D3B"/>
  <text x="1186" y="260" font-family="${FONT}" font-size="19" font-weight="700" fill="#8A6D3B">직접 매입 완료</text>
  <text x="1186" y="304" font-family="${FONT}" font-size="28" font-weight="700" fill="#162B49">공유지분매입센터</text>
  <line x1="1186" y1="334" x2="1496" y2="334" stroke="#E2E0D8" stroke-width="1.5"/>

  <rect x="1186" y="362" width="310" height="96" rx="4" fill="#FFFFFF" stroke="#E2E0D8" stroke-width="1.5"/>
  <text x="1210" y="400" font-family="${FONT}" font-size="20" font-weight="700" fill="#181A1D">잔금 정산 및 보유 종료</text>
  <text x="1210" y="434" font-family="${FONT}" font-size="17" fill="#4E5660">향후 세금 · 관리 · 분쟁 부담 해소</text>

  <rect x="1186" y="480" width="310" height="96" rx="4" fill="#FFFFFF" stroke="#E2E0D8" stroke-width="1.5"/>
  <text x="1210" y="518" font-family="${FONT}" font-size="20" font-weight="700" fill="#181A1D">중개 · 여신 알선 아님</text>
  <text x="1210" y="552" font-family="${FONT}" font-size="17" fill="#4E5660">자체 자금 직접 매입으로 진행</text>

  <rect x="1186" y="598" width="310" height="96" rx="4" fill="#F3F7F5" stroke="#C2D4CC" stroke-width="1.5"/>
  <text x="1210" y="636" font-family="${FONT}" font-size="20" font-weight="700" fill="#1D4D3E">비공개 원칙 준수</text>
  <text x="1210" y="670" font-family="${FONT}" font-size="17" fill="#4E5660">카카오톡 · 문자 상담으로만 응대</text>

  <!-- Footer strip -->
  <rect x="0" y="810" width="1600" height="90" fill="#F7F6F3"/>
  <line x1="0" y1="810" x2="1600" y2="810" stroke="#E2E0D8" stroke-width="1.5"/>
  <text x="72" y="862" font-family="${FONT}" font-size="18" fill="#4E5660">※ 일반 공유지분에 적용되며 합유 · 총유 · 등기된 처분제한 특약 · 사해행위 우려 물건은 제외됩니다.</text>
  <text x="1528" y="862" text-anchor="end" font-family="${FONT}" font-size="18" font-weight="700" fill="#162B49">공유지분매입센터</text>
</svg>`;

// 2. 매도인 준비 부담 최소화 실무 흐름도 (1600x760)
const svgSellerFlow = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="760" viewBox="0 0 1600 760">
  <rect width="1600" height="760" fill="#FFFFFF"/>
  <rect x="0" y="0" width="1600" height="8" fill="#162B49"/>
  <rect x="2" y="2" width="1596" height="756" fill="none" stroke="#E2E0D8" stroke-width="2"/>

  <text x="72" y="74" font-family="${FONT}" font-size="20" font-weight="700" fill="#8A6D3B">실무 구조도 02  ·  매도인 준비 최소화</text>
  <text x="72" y="124" font-family="${FONT}" font-size="38" font-weight="700" fill="#181A1D">매도인 준비 사항 vs 센터 실무 처리 범위</text>
  <line x1="72" y1="154" x2="1528" y2="154" stroke="#E2E0D8" stroke-width="2"/>

  <!-- Left row headers -->
  <rect x="72" y="196" width="220" height="210" rx="4" fill="#162B49"/>
  <text x="182" y="292" text-anchor="middle" font-family="${FONT}" font-size="24" font-weight="700" fill="#FFFFFF">매도인(고객)</text>
  <text x="182" y="328" text-anchor="middle" font-family="${FONT}" font-size="17" fill="#D4BE92">최소 정보만 전달</text>

  <rect x="72" y="432" width="220" height="210" rx="4" fill="#F7F6F3" stroke="#C9C5BA" stroke-width="1.5"/>
  <text x="182" y="528" text-anchor="middle" font-family="${FONT}" font-size="24" font-weight="700" fill="#181A1D">센터 실무 검토</text>
  <text x="182" y="564" text-anchor="middle" font-family="${FONT}" font-size="17" fill="#4E5660">공적장부 · 등기 전담</text>

  <!-- Step 1 -->
  <rect x="316" y="196" width="284" height="210" rx="4" fill="#F7F6F3" stroke="#162B49" stroke-width="1.5"/>
  <text x="342" y="238" font-family="${FONT}" font-size="17" font-weight="700" fill="#8A6D3B">STEP 01</text>
  <text x="342" y="274" font-family="${FONT}" font-size="22" font-weight="700" fill="#181A1D">3가지 정보 전달</text>
  <text x="342" y="314" font-family="${FONT}" font-size="17" fill="#4E5660">· 주소 또는 사건번호</text>
  <text x="342" y="344" font-family="${FONT}" font-size="17" fill="#4E5660">· 대략적인 지분율</text>
  <text x="342" y="374" font-family="${FONT}" font-size="17" fill="#4E5660">· 물건 유형 (상속/토지 등)</text>

  <rect x="316" y="432" width="284" height="210" rx="4" fill="#FFFFFF" stroke="#E2E0D8" stroke-width="1.5"/>
  <text x="342" y="480" font-family="${FONT}" font-size="20" font-weight="700" fill="#162B49">비공개 접수 확인</text>
  <text x="342" y="520" font-family="${FONT}" font-size="17" fill="#4E5660">카카오톡 · 문자 메시지로</text>
  <text x="342" y="550" font-family="${FONT}" font-size="17" fill="#4E5660">접수 확인 및 검토 착수</text>
  <text x="342" y="592" font-family="${FONT}" font-size="16" fill="#767E87">민감정보(주민번호) 불필요</text>

  <!-- Step 2 -->
  <rect x="624" y="196" width="284" height="210" rx="4" fill="#F3F7F5" stroke="#C2D4CC" stroke-width="1.5"/>
  <text x="650" y="238" font-family="${FONT}" font-size="17" font-weight="700" fill="#1D4D3E">STEP 02</text>
  <text x="650" y="274" font-family="${FONT}" font-size="22" font-weight="700" fill="#1D4D3E">추가 서류 준비 0건</text>
  <text x="650" y="314" font-family="${FONT}" font-size="15.5" fill="#4E5660">등기부등본이나 동의서를</text>
  <text x="650" y="344" font-family="${FONT}" font-size="15.5" fill="#4E5660">미리 발급받으실 필요 없이</text>
  <text x="650" y="374" font-family="${FONT}" font-size="15.5" fill="#4E5660">검토 결과만 기다리시면 됩니다</text>

  <rect x="624" y="432" width="284" height="210" rx="4" fill="#FFFFFF" stroke="#E2E0D8" stroke-width="1.5"/>
  <text x="650" y="480" font-family="${FONT}" font-size="20" font-weight="700" fill="#162B49">공적장부 자체 분석</text>
  <text x="650" y="520" font-family="${FONT}" font-size="17" fill="#4E5660">· 등기부 갑구 · 을구 확인</text>
  <text x="650" y="550" font-family="${FONT}" font-size="17" fill="#4E5660">· 건축물 · 토지대장 점검</text>
  <text x="650" y="580" font-family="${FONT}" font-size="17" fill="#4E5660">· 합유 · 총유 · 압류 필터링</text>

  <!-- Step 3 -->
  <rect x="932" y="196" width="284" height="210" rx="4" fill="#F7F6F3" stroke="#C9C5BA" stroke-width="1.5"/>
  <text x="958" y="238" font-family="${FONT}" font-size="17" font-weight="700" fill="#8A6D3B">STEP 03</text>
  <text x="958" y="274" font-family="${FONT}" font-size="22" font-weight="700" fill="#181A1D">서면 조건 검토 · 결정</text>
  <text x="958" y="314" font-family="${FONT}" font-size="17" fill="#4E5660">안내받으신 매입 조건을</text>
  <text x="958" y="344" font-family="${FONT}" font-size="17" fill="#4E5660">충분히 비교해 보신 뒤</text>
  <text x="958" y="374" font-family="${FONT}" font-size="17" fill="#4E5660">진행 여부를 결정합니다</text>

  <rect x="932" y="432" width="284" height="210" rx="4" fill="#FFFFFF" stroke="#E2E0D8" stroke-width="1.5"/>
  <text x="958" y="480" font-family="${FONT}" font-size="20" font-weight="700" fill="#162B49">가능 여부 · 조건 회신</text>
  <text x="958" y="520" font-family="${FONT}" font-size="17" fill="#4E5660">· 매입 가능/보류 명확 회신</text>
  <text x="958" y="550" font-family="${FONT}" font-size="17" fill="#4E5660">· 권리 · 점유 반영 조건 안내</text>
  <text x="958" y="580" font-family="${FONT}" font-size="17" fill="#4E5660">· 세무 확인 체크포인트 제공</text>

  <!-- Step 4 -->
  <rect x="1240" y="196" width="288" height="210" rx="4" fill="#162B49"/>
  <text x="1266" y="238" font-family="${FONT}" font-size="17" font-weight="700" fill="#D4BE92">STEP 04–05</text>
  <text x="1266" y="274" font-family="${FONT}" font-size="22" font-weight="700" fill="#FFFFFF">계약 및 잔금 정산</text>
  <text x="1266" y="314" font-family="${FONT}" font-size="17" fill="#D5DCE4">본인 기본 서류만 지참하여</text>
  <text x="1266" y="344" font-family="${FONT}" font-size="17" fill="#D5DCE4">잔금 수령과 이전 등기를</text>
  <text x="1266" y="374" font-family="${FONT}" font-size="17" fill="#D5DCE4">동시에 마무리합니다</text>

  <rect x="1240" y="432" width="288" height="210" rx="4" fill="#FFFFFF" stroke="#E2E0D8" stroke-width="1.5"/>
  <text x="1266" y="480" font-family="${FONT}" font-size="20" font-weight="700" fill="#162B49">법무사 동시 이행</text>
  <text x="1266" y="520" font-family="${FONT}" font-size="17" fill="#4E5660">· 잔금 입금 + 등기 접수 동시</text>
  <text x="1266" y="550" font-family="${FONT}" font-size="17" fill="#4E5660">· 30일 이내 실거래가 신고</text>
  <text x="1266" y="580" font-family="${FONT}" font-size="17" fill="#4E5660">· 소유권 이전 최종 완료</text>

  <!-- Footer strip -->
  <rect x="0" y="680" width="1600" height="80" fill="#F7F6F3"/>
  <line x1="0" y1="680" x2="1600" y2="680" stroke="#E2E0D8" stroke-width="1.5"/>
  <text x="72" y="728" font-family="${FONT}" font-size="18" fill="#4E5660">1차 검토는 무료이며, 서면 조건 확인 후 진행하지 않으셔도 별도 비용이 발생하지 않습니다.</text>
  <text x="1528" y="728" text-anchor="end" font-family="${FONT}" font-size="18" font-weight="700" fill="#162B49">공유지분매입센터</text>
</svg>`;

// 3. 2026년 5월 10일 이후 상속 소수지분 · 토지 세무 핵심 맵 (1600x780)
const svgInheritTaxMap = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="780" viewBox="0 0 1600 780">
  <rect width="1600" height="780" fill="#FFFFFF"/>
  <rect x="0" y="0" width="1600" height="8" fill="#162B49"/>
  <rect x="2" y="2" width="1596" height="776" fill="none" stroke="#E2E0D8" stroke-width="2"/>

  <text x="72" y="74" font-family="${FONT}" font-size="20" font-weight="700" fill="#8A6D3B">실무 구조도 03  ·  기준일 2026년 5월 10일 이후</text>
  <text x="72" y="124" font-family="${FONT}" font-size="38" font-weight="700" fill="#181A1D">공동상속 소수지분 · 토지 세무 3대 핵심 체크포인트</text>
  <line x1="72" y1="154" x2="1528" y2="154" stroke="#E2E0D8" stroke-width="2"/>

  <!-- Card 1 -->
  <rect x="72" y="194" width="464" height="454" rx="6" fill="#F7F6F3" stroke="#C9C5BA" stroke-width="1.5"/>
  <rect x="72" y="194" width="464" height="6" fill="#162B49"/>
  <text x="104" y="246" font-family="${FONT}" font-size="18" font-weight="700" fill="#8A6D3B">01  ·  취득세 · 양도세</text>
  <text x="104" y="288" font-family="${FONT}" font-size="27" font-weight="700" fill="#181A1D">공동상속주택 소수지분</text>
  <line x1="104" y1="316" x2="504" y2="316" stroke="#E2E0D8" stroke-width="1.5"/>

  <rect x="104" y="340" width="400" height="90" rx="4" fill="#FFFFFF" stroke="#E2E0D8" stroke-width="1"/>
  <text x="126" y="376" font-family="${FONT}" font-size="19" font-weight="700" fill="#162B49">주택 수 산정 원칙</text>
  <text x="126" y="408" font-family="${FONT}" font-size="17" fill="#4E5660">최다 지분자 귀속 → 소수지분 제외 가능</text>

  <rect x="104" y="448" width="400" height="90" rx="4" fill="#FAF3F2" stroke="#DEC3C0" stroke-width="1"/>
  <text x="126" y="484" font-family="${FONT}" font-size="19" font-weight="700" fill="#8B2E26">추가 매입 지분 주의</text>
  <text x="126" y="516" font-family="${FONT}" font-size="17" fill="#4F1C17">유상 취득 지분은 별도 중과 판정 대상</text>

  <text x="104" y="582" font-family="${FONT}" font-size="15" fill="#767E87">지방세법 시행령 제28조의4 제5항</text>
  <text x="104" y="608" font-family="${FONT}" font-size="13.5" fill="#767E87">소득세법 시행령 제155조 제3항 · 사전-2020-법규재산-0566</text>

  <!-- Card 2 -->
  <rect x="568" y="194" width="464" height="454" rx="6" fill="#F7F6F3" stroke="#C9C5BA" stroke-width="1.5"/>
  <rect x="568" y="194" width="464" height="6" fill="#162B49"/>
  <text x="600" y="246" font-family="${FONT}" font-size="18" font-weight="700" fill="#8A6D3B">02  ·  종합부동산세</text>
  <text x="600" y="288" font-family="${FONT}" font-size="27" font-weight="700" fill="#181A1D">주택 수 제외 3대 요건</text>
  <line x1="600" y1="316" x2="1000" y2="316" stroke="#E2E0D8" stroke-width="1.5"/>

  <rect x="600" y="340" width="400" height="60" rx="4" fill="#FFFFFF" stroke="#E2E0D8" stroke-width="1"/>
  <text x="622" y="378" font-family="${FONT}" font-size="20" font-weight="700" fill="#162B49">5년 미만</text>
  <text x="738" y="378" font-family="${FONT}" font-size="17" fill="#4E5660">상속개시일로부터 경과 기준</text>

  <rect x="600" y="414" width="400" height="60" rx="4" fill="#FFFFFF" stroke="#E2E0D8" stroke-width="1"/>
  <text x="622" y="452" font-family="${FONT}" font-size="20" font-weight="700" fill="#162B49">40% 이하</text>
  <text x="738" y="452" font-family="${FONT}" font-size="17" fill="#4E5660">상속 지분율 요건</text>

  <rect x="600" y="488" width="400" height="60" rx="4" fill="#FFFFFF" stroke="#E2E0D8" stroke-width="1"/>
  <text x="622" y="526" font-family="${FONT}" font-size="20" font-weight="700" fill="#162B49">6억 · 3억</text>
  <text x="738" y="526" font-family="${FONT}" font-size="17" fill="#4E5660">지분 상당 공시가(수도권/지방)</text>

  <text x="600" y="582" font-family="${FONT}" font-size="15" fill="#767E87">종합부동산세법 시행령 제4조의3 제3항 제3호 나목</text>
  <text x="600" y="608" font-family="${FONT}" font-size="15" fill="#767E87">※ 과세표준 합산 배제 아님 · 신고 기간 별도 신청</text>

  <!-- Card 3 -->
  <rect x="1064" y="194" width="464" height="454" rx="6" fill="#F7F6F3" stroke="#C9C5BA" stroke-width="1.5"/>
  <rect x="1064" y="194" width="464" height="6" fill="#8A6D3B"/>
  <text x="1096" y="246" font-family="${FONT}" font-size="18" font-weight="700" fill="#8A6D3B">03  ·  상속 토지 · 임야</text>
  <text x="1096" y="288" font-family="${FONT}" font-size="27" font-weight="700" fill="#181A1D">비사업용(+10%p) 제외 3축</text>
  <line x1="1096" y1="316" x2="1496" y2="316" stroke="#E2E0D8" stroke-width="1.5"/>

  <rect x="1096" y="340" width="400" height="60" rx="4" fill="#FFFFFF" stroke="#E2E0D8" stroke-width="1"/>
  <text x="1118" y="378" font-family="${FONT}" font-size="20" font-weight="700" fill="#8A6D3B">3년 간주</text>
  <text x="1236" y="378" font-family="${FONT}" font-size="17" fill="#4E5660">상속개시 후 3년 미경과 농지</text>

  <rect x="1096" y="414" width="400" height="60" rx="4" fill="#FFFFFF" stroke="#E2E0D8" stroke-width="1"/>
  <text x="1118" y="452" font-family="${FONT}" font-size="20" font-weight="700" fill="#8A6D3B">5년 이내</text>
  <text x="1236" y="452" font-family="${FONT}" font-size="17" fill="#4E5660">상속개시일로부터 5년 내 양도</text>

  <rect x="1096" y="488" width="400" height="60" rx="4" fill="#FFFFFF" stroke="#E2E0D8" stroke-width="1"/>
  <text x="1118" y="526" font-family="${FONT}" font-size="20" font-weight="700" fill="#8A6D3B">8년 재촌</text>
  <text x="1236" y="526" font-family="${FONT}" font-size="17" fill="#4E5660">피상속인 자경 (도시지역 제외)</text>

  <text x="1096" y="582" font-family="${FONT}" font-size="15" fill="#767E87">소득세법 시행령 제168조의8 · 제168조의14</text>
  <text x="1096" y="608" font-family="${FONT}" font-size="15" fill="#767E87">※ 양도 전 담당 세무사 최종 확인 필수</text>

  <!-- Footer strip -->
  <rect x="0" y="694" width="1600" height="86" fill="#F7F6F3"/>
  <line x1="0" y1="694" x2="1600" y2="694" stroke="#E2E0D8" stroke-width="1.5"/>
  <text x="72" y="744" font-family="${FONT}" font-size="18" fill="#4E5660">세무 요건은 사실관계 · 세대 구성 · 세법 개정에 따라 달라지므로 계약 전 세무사 확인을 반드시 거치시기 바랍니다.</text>
  <text x="1528" y="744" text-anchor="end" font-family="${FONT}" font-size="18" font-weight="700" fill="#162B49">공유지분매입센터</text>
</svg>`;

const jobs = [
  { name: 'solo-transfer-structure.webp', svg: svgSoloTransfer },
  { name: 'seller-journey-map.webp', svg: svgSellerFlow },
  { name: 'inherit-tax-map.webp', svg: svgInheritTaxMap },
];

for (const job of jobs) {
  const info = await renderSvgToWebp(job.svg, join(outDir, job.name));
  console.log(`Generated ${job.name}: ${info.width}x${info.height} (${info.size} bytes)`);
}
