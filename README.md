# Flight Shade

비행 경로와 출발 일시로 태양의 위치를 계산해, 원하는 햇빛 조건에 맞는 창가 좌석을 추천하는 웹 앱입니다. 그늘, 햇빛, 일출, 일몰 중 선호를 선택하고 결과를 링크나 PNG 이미지로 공유할 수 있습니다.

[한국어 서비스](https://yheun03.github.io/flight-shade/) | [English](https://yheun03.github.io/flight-shade/en/)

## 주요 기능

- 7,917개 공항의 코드, 도시, 공항 이름 검색
- 그늘, 햇빛, 일출, 일몰 선호에 따른 왼쪽 또는 오른쪽 창가 추천
- 지도에서 대권 경로, 비행 위치와 태양 방향 확인
- 비행 타임라인 재생, 일출과 일몰 예상 시점으로 이동
- 출발 공항의 현지 시간대와 서머타임을 반영한 계산
- 항공편과 선호를 복원하는 링크 공유, 가로 1080px PNG 저장과 파일 공유
- KR / EN 언어 전환, 데스크톱 입력 패널과 모바일 바텀 시트

## 사용 방법

1. 출발 공항과 도착 공항을 선택합니다. 가운데 교환 버튼으로 방향을 바꿀 수 있습니다.
2. 출발 날짜, 출발 공항 현지 시간과 실제 비행시간을 입력합니다.
3. 좌석 선호를 선택하면 추천 결과와 주소가 자동으로 갱신됩니다.
4. 타임라인을 움직이거나 재생해 비행 중 태양 방향을 확인합니다.
5. ‘결과 공유’에서 링크를 복사하거나 추천 카드 이미지를 저장하고 공유합니다.

일반 주소로 접속하면 기기의 현재 날짜와 시간을 분 단위로 입력합니다. 기본 경로는 인천(ICN)에서 오사카 간사이(KIX), 비행시간은 1시간 25분, 선호는 그늘입니다. 공유 링크로 접속하면 현재 시각 대신 링크의 항공편 정보를 복원합니다.

날짜와 시간은 출발 공항의 현지 시각으로 해석합니다. 기본 일시는 기기 시각을 사용하므로 다른 시간대의 공항에서 출발한다면 실제 일정으로 수정하세요. 공항 변경 시 비행시간을 추정하며 사용자가 직접 수정할 수 있습니다.

## 화면과 조작

전체 페이지는 화면 높이에 고정되며 가로와 세로 페이지 스크롤을 사용하지 않습니다. 입력 항목이 넘치면 설정 패널 내부에서만 스크롤하고 결과 보기 버튼은 고정합니다. 데스크톱에서는 지도 옆에 경로 설정 패널을 표시합니다. 960px 이하에서는 바텀 시트를 사용하며, 출도착 요약을 시트에 모아 지도 영역을 확보합니다.

- 바텀 시트는 내용과 가시 화면 높이에 맞춰 열립니다. 요약 바, 핸들 드래그 또는 Esc로 열고 접을 수 있습니다.
- ‘결과 보기’는 하단에 고정됩니다. 모바일에서는 결과 확인 시 시트를 접고 요약 버튼으로 포커스를 이동합니다.
- 공간이 충분하면 입력만으로 시트 높이가 바뀌지 않습니다. 키보드 표시나 확대, 오류 안내 등으로 공간이 부족하면 내부 스크롤로 항목에 접근할 수 있습니다.
- 공항 선택 박스는 전체 영역을 클릭할 수 있습니다. 도시명과 공항명은 줄바꿈해 표시하며, 검색 목록은 내용에 맞춰 넓어지고 화면 너비 안으로 제한됩니다.
- 공항 검색은 방향키, Enter, Esc, 마우스와 터치를 지원합니다. 한글 조합 입력을 보호하고 선택 후 키보드 포커스를 유지합니다.
- 타임라인은 낮을 골드, 밤을 네이비로 표시합니다. 일출 마커는 하늘색, 일몰 마커는 주황색이며 선택하면 해당 시점으로 이동합니다.
- 경과 시간은 고정 너비에 우측 정렬하여 재생 중 타임라인 길이를 유지합니다. 이벤트 시각은 출발 공항의 현지 시간 기준입니다.

디자인은 `CLAUDE.md`의 포트폴리오 기반 규격을 적용합니다. 본문은 Pretendard Variable, 주요 행동은 차콜 버튼과 블루 hover, 입력은 사각형, 카드와 모달은 18px 모서리를 사용합니다. 라이트, 다크, 시스템 테마를 지원하며 선택은 `ui:theme`에 저장합니다. 워드마크와 파비콘의 빨간 점은 두 테마에서 `#ff4500`을 유지합니다. 글꼴은 자체 호스팅한 서브셋을 `font-display: optional`로 제공하고 데이터 절약 및 느린 연결에서는 시스템 글꼴로 전환합니다.

## 결과 이미지 공유

공유창에서 생성하는 가로 1080px PNG에는 출도착 공항, 추천 좌석, 출발 일시, 비행시간과 일출 및 일몰 이벤트가 포함됩니다. 미리보기, 저장 파일과 다른 앱에 전달하는 이미지는 동일합니다. 이미지는 브라우저에서 생성하며 서버로 업로드하지 않습니다.

‘이미지 저장’으로 PNG를 내려받을 수 있습니다. 파일 공유를 지원하는 환경에서는 ‘다른 앱으로 공유’로 전달할 수 있으며, 공유 가능한 앱은 운영체제와 설치된 앱에 따라 달라집니다. 웹에서 인스타그램 스토리 편집기를 직접 지정해 여는 기능은 제공하지 않습니다.

## 기술 구성

Nuxt 4.7.1, Vue 3, strict TypeScript와 SCSS로 작성한 프로젝트입니다. 지도는 Leaflet과 OpenStreetMap, 태양 계산은 SunCalc, 아이콘은 Lucide를 사용합니다. API 키나 별도 서버 없이 브라우저에서 계산합니다. 지도 타일은 인터넷 연결이 필요합니다. 글꼴은 자체 호스팅합니다.

### 로컬 실행

Node.js 26 이상이 필요하며 `.nvmrc`는 검증한 최신 안정 버전 26.15.0으로 고정합니다.

```sh
nvm install
nvm use
npm ci
npm run dev
```

```sh
npm test
npm run typecheck
npm run lint
npm run build
npm run preview
```

### 브라우저 검사

```sh
npx playwright install chromium
npm run test:e2e
```

실제 GitHub Pages 정적 출력으로 360, 640, 768, 900, 1024, 1280, 1920px의 라이트와 다크 화면, PNG 공유, 언어 및 방문 기록, 공항 검색 재시도와 테마 저장을 검사합니다. 지도 동작 검사는 외부 타일 서비스 상태의 영향을 받지 않도록 타일 응답을 고정합니다.

### GitHub Pages 배포

서비스 주소는 [yheun03.github.io/flight-shade](https://yheun03.github.io/flight-shade/)입니다. `build:pages`가 Nuxt의 baseURL과 공개 사이트 주소를 지정하고 `.output/public/`에 정적 파일을 생성합니다.

1. 저장소의 **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 선택합니다.
2. `main`에 push하면 **Deploy Flight Shade to GitHub Pages** 워크플로가 테스트, 빌드와 정적 HTML 검사를 실행한 뒤 배포합니다. 수동 실행도 지원합니다.

배포 경로를 로컬에서 확인하려면 다음 명령을 사용합니다.

```sh
npm run build:pages
npm run check:build
npm run preview:pages
# http://127.0.0.1:4173/flight-shade/
```

`npm run deploy`는 `gh-pages` 브랜치에 직접 배포하는 대안입니다. 이 경우 Pages 소스를 **Deploy from a branch → gh-pages / (root)**로 설정하고 Git push 인증을 준비해야 합니다. Actions 배포와 직접 배포 중 한 방식을 선택하세요.

## 공유 URL

```text
https://yheun03.github.io/flight-shade/?from=ICN&to=KIX&date=2026-12-03&time=14%3A50&duration=85&preference=shade
```

- `from`, `to`: IATA 공항 코드
- `date`: 출발 공항의 현지 날짜, `YYYY-MM-DD`
- `time`: 출발 공항의 현지 시간, `HH:mm`
- `duration`: 비행시간, 15~1440분
- `preference`: `shade`, `sun`, `sunrise`, `sunset`. 생략하면 `shade`

영어 주소는 `/flight-shade/en/`이며 언어 전환 시 항공편 정보를 유지합니다. 위 날짜와 시간은 주소 형식을 설명하기 위한 예시입니다. 일반 접속의 기본 일시를 고정하지 않습니다.

계산은 공항의 IANA 시간대를 사용합니다. 서머타임으로 존재하지 않는 시간은 오류로 표시하고, 반복되는 시간은 먼저 도래하는 시각을 선택합니다. 쿼리 파라미터와 언어별 정적 HTML을 사용하므로 별도 서버의 경로 재작성 설정이 필요하지 않습니다.

## 계산 기준과 범위

최단 대권 경로를 240개 동일 시간 구간으로 나누어 SunCalc 1.9.0으로 태양 고도와 방위를 계산합니다. 기체 진행 방향과 비교해 왼쪽, 오른쪽, 앞뒤, 야간으로 분류하며 앞뒤는 기수와 꼬리 방향 각각 15도 이내입니다.

- 그늘은 좌우 중 햇빛 노출이 적은 쪽, 햇빛은 많은 쪽을 추천합니다. 좌우 차이가 2% 미만이면 양쪽을 추천합니다.
- 일출과 일몰은 해당 이벤트의 태양 방향으로 추천합니다. 이벤트가 없으면 없다고 표시하고, 기수나 꼬리 방향이면 앞쪽 또는 뒤쪽으로 표시합니다.
- 약 10.7km 순항 고도의 지평선 하강각과 대기 굴절을 근사합니다. 비행 시작과 끝 15%는 상승과 하강으로 근사하며 주야 전환을 이분 탐색으로 보정합니다.
- 비행시간 추정은 거리/780km/h + 20분을 5분 단위로 반올림합니다.

실제 항로, 운항 속도, 구름, 기체 자세와 창문 구조는 반영하지 않습니다. 비율은 각 방향에 태양이 있는 비행 구간의 비중이며 실제 일사량 측정값은 아닙니다.

## 검색, 접근성과 성능

한국어 `/`와 영어 `/en/`를 Nuxt generate로 미리 렌더링합니다. 언어별 title, description, canonical, hreflang, Open Graph와 WebApplication JSON-LD를 제공하며 `sitemap.xml`, `robots.txt`, `llms.txt`를 생성합니다. 개별 항공편 URL의 canonical은 해당 언어의 기본 주소로 통합합니다.

계산 방법과 한계는 헤더의 이용 안내에서 확인할 수 있습니다. `llms.txt`는 서비스 설명용 보조 문서이며 검색 노출이나 AI 인용을 보장하지 않습니다. 프로젝트 Pages의 `/flight-shade/robots.txt`는 도메인 루트의 `/robots.txt`와 다릅니다.

키보드 조작, combobox 상태, 입력 오류 연결, 결과 갱신 알림, 포커스 표시, 모바일 시트의 포커스 제한과 복귀, 고대비 및 reduced-motion 스타일을 제공합니다. 브라우저 기본 날짜와 시간 선택기의 언어는 기기 설정을 따릅니다.

주요 공항만 초기 번들에 포함하고 전체 공항 데이터는 검색하거나 공유 주소의 공항을 복원할 때 불러옵니다. 지도와 PNG 생성 코드는 사용할 때 별도 청크로 로드하며, 입력 갱신을 150ms로 모으고 시간과 선호 변경만으로 경로를 다시 그리지 않습니다.

`npm test`는 계산, 이벤트 선호, 시간대, URL, 언어, 메타데이터와 공항 데이터 로딩을 검사합니다. `npm run check:build`는 언어별 HTML, 배포 경로, 구조화 데이터, sitemap과 초기 JavaScript 300kB 예산을 검사합니다. Nuxt 라우터와 hydration 런타임을 포함하도록 기존 Vite의 250kB 예산을 300kB로 조정했으며, prefetch로 분리된 지도 청크는 초기 실행량에 포함하지 않습니다.

## 프로젝트 구조

```text
app/app.vue                       NuxtLayout과 NuxtPage
app/pages/index.vue, en.vue        한국어와 영어 Nuxt 라우트
app/layouts/default.vue           화면 외곽
app/components/pages/index/       대시보드, 공항 입력, 클라이언트 지도
app/components/common/            버튼, 로고와 테마 선택
app/store/ui/theme.ts              테마 선택과 실제 모드
app/plugins/theme.client.ts        저장소와 시스템 테마 연결
app/composables/feature/          공항 목록과 지연 로딩
app/assets/                      SCSS와 초기 공항 데이터
app/types/                       공항, 비행 결과와 태양 위치 타입
app/utils/                       계산, 시간대, PNG와 메타데이터
app/i18n/                        한국어와 영어 문구
public/data/                     전체 공항 정적 JSON
server/routes/                   robots.txt와 sitemap.xml
nuxt.config.ts                   Nuxt 설정과 정적 경로
scripts/                         정적 빌드 결과 검사
tests/unit/                      계산, 언어, 배포와 공항 로딩 검사
tests/e2e/                       화면 경계, 테마, 검색과 공유 검사
```

## 데이터와 참고

- 디자인: [포트폴리오](https://yheun03.github.io/)
- 화면 경험 참고: [FlightSide](https://flightside.app/)
- 프로젝트 구조 참고: [planearby](https://github.com/yheun03/planearby)
- 공항: [mwgg/Airports](https://github.com/mwgg/Airports), 2026-11-06 다운로드. 유효한 IATA 코드, 좌표와 IANA 시간대를 가진 7,917개 항목. [MIT 라이선스](public/licenses/airports-MIT.txt)
- 글꼴과 워드마크: [Pretendard](https://github.com/orioncactus/pretendard), [SIL Open Font License](public/licenses/pretendard-OFL.txt)
- 아이콘: [Lucide](https://lucide.dev/), [ISC 라이선스](public/licenses/lucide-ISC.txt)
- 태양 위치: [SunCalc 1.9.0](https://github.com/mourner/suncalc/tree/v1.9.0), BSD-2-Clause
- 지도: [Leaflet](https://leafletjs.com/), [OpenStreetMap](https://www.openstreetmap.org/copyright), [타일 이용 정책](https://operations.osmfoundation.org/policies/tiles/)
- 이미지 공유: [Web Share API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share), [Meta의 스토리 공유 문서](https://developers.facebook.com/documentation/instagram-platform/sharing-to-stories)

항공편은 계정, DB, 쿠키에 저장하지 않습니다. 공유 URL과 내려받은 이미지는 사용자가 직접 관리합니다. 지도 공급자는 표시 지역의 타일 요청을, jsDelivr는 폰트 요청을 받습니다.
