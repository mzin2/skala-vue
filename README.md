# ATMOS

> 세계 도시의 현재 날씨와 예보를 간결하게 확인하는 Vue 날씨 대시보드

ATMOS는 도시와 지역을 검색해 현재 날씨, 5일 예보, 3시간 단위 예보를 확인하고 최대 두 도시를 비교하는 데스크톱 웹 애플리케이션입니다. 교육 PDF의 Weather Axios Hands-on처럼 Vue에서 Axios로 외부 API를 직접 호출합니다.

## 주요 기능

### 전 세계 도시·지역 검색

- 한글 또는 영문 도시·지역명을 검색할 수 있습니다.
- Nominatim을 우선 사용하고 결과가 없을 때 Open-Meteo Geocoding을 사용합니다.
- 동명 지역은 상위 행정구역과 국가명을 함께 표시합니다.
- 중복 좌표를 제거하고 최대 5개 결과를 표시합니다.
- 자동완성이 아닌 검색 버튼 또는 Enter 제출 방식으로 요청합니다.

### 현재 날씨 카드

- 도시명, 국가명, 현재 기온, 날씨 상태, 체감온도와 습도를 표시합니다.
- 카드를 클릭하면 선택 도시가 변경됩니다.
- 카드 내부의 상세 보기와 비교 추가 버튼에는 `.stop` 이벤트 수식어를 적용했습니다.
- 날씨 코드를 맑음, 구름 많음, 흐림, 보슬비, 소나기, 폭우 등 자연스러운 한국어 표현으로 변환합니다.

### 도시 상세 날씨

동적 경로 `/weather/:cityId`에서 좌표 기반 날씨를 조회합니다.

- 현재 기온, 체감온도, 습도, 풍속, 최고·최저기온
- 5일간 최저·최고기온과 강수확률
- 최대 40개의 3시간 단위 예보
- 기온·강수확률·풍속 변화가 큰 시간대 강조

### 섭씨·화씨 전환

Pinia `configStore`에서 온도 단위를 관리합니다. 단위를 바꾸면 메인, 상세, 비교 화면의 온도와 풍속 표시가 함께 변경됩니다.

### 두 도시 비교

- 최대 두 도시의 현재 기온, 체감온도, 습도, 풍속과 강수확률을 비교합니다.
- 두 도시의 5일 예보를 카드로 나란히 표시합니다.
- 개별 도시 삭제와 비교 목록 전체 초기화를 지원합니다.

### 화면 상태와 라우팅

- 검색 로딩, 빈 결과와 API 실패 상태를 구분해 표시합니다.
- 로고를 클릭하면 메인 화면으로 이동합니다.
- Vue Router View를 지연 로딩합니다.
- 상세 동적 경로, 소개, 비교와 Catch-all 404 화면을 제공합니다.

## 페이지 구성

| 경로               | View                 | 기능                                            |
| ------------------ | -------------------- | ----------------------------------------------- |
| `/`                | `WeatherHomeView`    | 도시 검색, 현재 날씨 카드, 상세 이동, 비교 추가 |
| `/weather/:cityId` | `WeatherDetailView`  | 현재 날씨와 5일·3시간 예보                      |
| `/compare`         | `WeatherCompareView` | 최대 두 도시의 날씨 비교                        |
| `/about`           | `WeatherAboutView`   | 서비스 소개와 사용 방법                         |
| `/:pathMatch(.*)*` | `NotFoundView`       | 404 안내와 메인 이동                            |

## 기술 스택

- Vue 3, Composition API, JavaScript
- Vite, Vue Router, Pinia
- Axios
- Element Plus, Lucide Vue Next
- CSS Custom Properties
- ESLint, Prettier

## 프로젝트 구조

```text
src/
├── components/
│   ├── BaseDashboardCard.vue
│   ├── ForecastList.vue
│   ├── SearchBar.vue
│   ├── UnitToggler.vue
│   └── WeatherCard.vue
├── router/
│   └── index.js
├── services/
│   └── weatherApi.js
├── stores/
│   ├── configStore.js
│   └── weatherStore.js
├── styles/
│   └── main.css
├── views/
│   ├── NotFoundView.vue
│   ├── WeatherAboutView.vue
│   ├── WeatherCompareView.vue
│   ├── WeatherDetailView.vue
│   └── WeatherHomeView.vue
├── App.vue
└── main.js
```


## 설치 및 실행

### 1. 패키지 설치

```bash
npm install
```

### 2. 환경변수 설정

```bash
cp .env.example .env
```

`.env`에 OpenWeather API 키를 입력합니다.

```dotenv
VITE_OPENWEATHER_API_KEY=발급받은_OpenWeather_API_키
```

### 3. 개발 서버 실행

```bash
npm run dev
```

## API 호출 흐름

```text
Vue
├── Axios → Nominatim / Open-Meteo Geocoding
└── Axios → OpenWeather Current Weather / 5 Day Forecast
```

1. 검색어를 외부 지오코딩 API에 전달해 위도와 경도를 받습니다.
2. 각 좌표로 OpenWeather 현재 날씨와 5일·3시간 예보를 병렬 요청합니다.
3. 서비스 파일에서 응답을 정규화한 뒤 Pinia Store에 저장합니다.

## npm 명령

| 명령             | 설명                          |
| ---------------- | ----------------------------- |
| `npm run dev`    | Vite 개발 서버 실행           |
| `npm run format` | Prettier 형식 정리            |
| `npm run lint`   | ESLint 검사                   |
| `npm run build`  | `dist/` Production Build 생성 |

## 빌드와 Vercel 배포

```bash
npm run format
npm run lint
npm run build
```

## 데이터 출처

- 지역 검색: [OpenStreetMap Nominatim](https://nominatim.org/)
- 대체 지역 검색: [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- 현재 날씨와 예보: [OpenWeather](https://openweathermap.org/)
