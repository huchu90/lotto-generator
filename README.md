# 🎱 로또 6/45 번호 생성기

통계 기반 스마트 로또 번호 추천 웹 애플리케이션

## 📋 프로젝트 소개

과거 로또 당첨 데이터를 분석하여 다양한 모드로 번호를 생성하는 웹 애플리케이션입니다.

### 주요 기능

- **3가지 생성 모드**
  - 🎲 완전랜덤: 순수 랜덤 생성
  - 🔥 핫넘버: 자주 나온 번호 가중치 적용
  - ❄️ 콜드넘버: 적게 나온 번호 가중치 적용

- **번호 선택 시스템**
  - 포함 번호: 반드시 결과에 포함 (최대 6개)
  - 제외 번호: 결과에서 완전 제외
  - 3단계 토글: 기본 → 포함 → 제외

- **통계 분석**
  - 번호별 출현 빈도 차트
  - 핫넘버/콜드넘버 TOP 10
  - 기간별 분석 (10/20/50/100회)

- **당첨번호 조회**
  - 동행복권 API 연동
  - 최근 5회 당첨번호 표시
  - 보너스 번호 구분 표시

## 🏗️ 프로젝트 구조

```
lotto-generator/
├── index.html              # 메인 HTML
├── css/
│   └── style.css           # 스타일시트
├── js/
│   ├── app.js              # 메인 앱 (통합)
│   ├── generator.js        # 번호 생성 로직
│   ├── api.js              # API 통신
│   └── stats.js            # 통계 계산
├── data/
│   └── winning-numbers.json # 폴백 데이터
└── README.md
```

## 🚀 시작하기

### 로컬 실행

```bash
# 프로젝트 폴더로 이동
cd lotto-generator

# 로컬 서버 실행 (Python)
python -m http.server 8080

# 또는 Node.js
npx serve
```

브라우저에서 `http://localhost:8080` 접속

### 정적 파일 실행

`index.html`을 브라우저에서 직접 열어도 동작합니다.
(API 호출 시 CORS 프록시 자동 사용)

## 🎨 기술 스택

| 분류 | 기술 |
|------|------|
| Frontend | HTML5, CSS3, JavaScript (ES6+) |
| 차트 | Chart.js 3.9.1 |
| API | 동행복권 API + CORS 프록시 |
| 디자인 | 모바일 퍼스트 반응형 |

## ⌨️ 키보드 단축키

| 단축키 | 동작 |
|--------|------|
| `Ctrl/Cmd + Enter` | 번호 생성 |
| `Escape` | 선택 초기화 |

## 📊 통계 기능

### 출현 빈도 분석
- 1~45번 각 번호의 출현 횟수
- 막대 차트 시각화
- 번호별 색상 구분

### 핫넘버 / 콜드넘버
- 핫넘버: 출현 빈도 상위 10개
- 콜드넘버: 출현 빈도 하위 10개
- 선택 기간 기준 계산

## 🔧 API 설정

### CORS 이슈 해결

동행복권 API는 CORS를 지원하지 않으므로 프록시를 사용합니다:

```javascript
// api.js
const API_CONFIG = {
    CORS_PROXY: 'https://api.allorigins.win/raw?url='
};
```

### 프로덕션 배포 시

자체 백엔드 프록시 서버 구축을 권장합니다:

```javascript
// 예시: 자체 프록시 URL로 변경
CORS_PROXY: 'https://your-api.com/proxy?url='
```

## ⚠️ 면책 조항

- 본 서비스는 **참고용**으로만 사용해주세요
- 로또 당첨을 **보장하지 않습니다**
- 로또는 **확률 게임**입니다
- 과도한 도박은 **자제**해주세요

## 📁 파일별 설명

### generator.js
- `state`: 상태 관리 객체
- `generateNumbers()`: 메인 생성 함수
- `generateWithWeight(mode)`: 가중치 적용 생성
- `getBallColorClass(num)`: 번호별 색상

### api.js
- `fetchWinningNumber(round)`: 특정 회차 조회
- `fetchRecentRounds(count)`: 최근 N회차 조회
- 캐싱, 재시도, 폴백 로직 포함

### stats.js
- `calculateStats(history)`: 전체 통계 계산
- `getHotNumbers()`: 핫넘버 추출
- `getColdNumbers()`: 콜드넘버 추출
- `renderStatsChart()`: 차트 렌더링

### app.js
- DOM 요소 캐싱
- 이벤트 리스너 설정
- 모든 모듈 통합

## 🧪 테스트

브라우저 콘솔에서:

```javascript
// 생성기 테스트
runAllTests();

// 디버그 정보 (localhost에서만)
console.log(window.appDebug);
```

## 📜 라이선스

MIT License

---

© 2026 로또 6/45 번호 생성기
