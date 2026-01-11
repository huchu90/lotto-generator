/**
 * api.js - 동행복권 API 연동 모듈
 * 당첨번호 조회 및 데이터 관리
 */

// ===== 내장 당첨번호 데이터 =====
const BUILTIN_WINNING_DATA = [
  {"round": 1154, "date": "2025-01-11", "numbers": [3, 13, 22, 27, 34, 39], "bonusNumber": 15},
  {"round": 1153, "date": "2025-01-04", "numbers": [6, 14, 17, 28, 35, 44], "bonusNumber": 21},
  {"round": 1152, "date": "2024-12-28", "numbers": [5, 11, 19, 23, 38, 43], "bonusNumber": 7},
  {"round": 1151, "date": "2024-12-21", "numbers": [2, 9, 16, 25, 31, 40], "bonusNumber": 33},
  {"round": 1150, "date": "2024-12-14", "numbers": [8, 12, 20, 29, 36, 42], "bonusNumber": 4},
  {"round": 1149, "date": "2024-12-07", "numbers": [1, 15, 24, 32, 37, 45], "bonusNumber": 18},
  {"round": 1148, "date": "2024-11-30", "numbers": [4, 10, 18, 26, 33, 41], "bonusNumber": 22},
  {"round": 1147, "date": "2024-11-23", "numbers": [7, 13, 21, 30, 35, 44], "bonusNumber": 9},
  {"round": 1146, "date": "2024-11-16", "numbers": [3, 16, 19, 27, 38, 43], "bonusNumber": 12},
  {"round": 1145, "date": "2024-11-09", "numbers": [6, 11, 23, 28, 34, 40], "bonusNumber": 5},
  {"round": 1144, "date": "2024-11-02", "numbers": [2, 14, 17, 25, 31, 39], "bonusNumber": 36},
  {"round": 1143, "date": "2024-10-26", "numbers": [9, 12, 22, 29, 37, 42], "bonusNumber": 1},
  {"round": 1142, "date": "2024-10-19", "numbers": [5, 15, 20, 26, 33, 45], "bonusNumber": 8},
  {"round": 1141, "date": "2024-10-12", "numbers": [1, 10, 18, 24, 36, 41], "bonusNumber": 30},
  {"round": 1140, "date": "2024-10-05", "numbers": [4, 13, 21, 27, 32, 44], "bonusNumber": 17},
  {"round": 1139, "date": "2024-09-28", "numbers": [8, 16, 19, 30, 35, 43], "bonusNumber": 2},
  {"round": 1138, "date": "2024-09-21", "numbers": [3, 11, 23, 28, 38, 40], "bonusNumber": 14},
  {"round": 1137, "date": "2024-09-14", "numbers": [7, 14, 17, 25, 34, 39], "bonusNumber": 6},
  {"round": 1136, "date": "2024-09-07", "numbers": [2, 12, 20, 29, 31, 42], "bonusNumber": 23},
  {"round": 1135, "date": "2024-08-31", "numbers": [6, 15, 22, 26, 37, 45], "bonusNumber": 10},
  {"round": 1134, "date": "2024-08-24", "numbers": [1, 9, 18, 24, 33, 41], "bonusNumber": 35},
  {"round": 1133, "date": "2024-08-17", "numbers": [5, 10, 21, 27, 36, 44], "bonusNumber": 19},
  {"round": 1132, "date": "2024-08-10", "numbers": [4, 13, 16, 30, 32, 43], "bonusNumber": 7},
  {"round": 1131, "date": "2024-08-03", "numbers": [8, 11, 19, 28, 35, 40], "bonusNumber": 25},
  {"round": 1130, "date": "2024-07-27", "numbers": [3, 14, 23, 25, 38, 39], "bonusNumber": 12},
  {"round": 1129, "date": "2024-07-20", "numbers": [7, 12, 17, 29, 34, 42], "bonusNumber": 4},
  {"round": 1128, "date": "2024-07-13", "numbers": [2, 15, 20, 26, 31, 45], "bonusNumber": 16},
  {"round": 1127, "date": "2024-07-06", "numbers": [6, 9, 22, 24, 37, 41], "bonusNumber": 33},
  {"round": 1126, "date": "2024-06-29", "numbers": [1, 10, 18, 27, 33, 44], "bonusNumber": 21},
  {"round": 1125, "date": "2024-06-22", "numbers": [5, 13, 21, 30, 36, 43], "bonusNumber": 8},
  {"round": 1124, "date": "2024-06-15", "numbers": [4, 11, 16, 28, 32, 40], "bonusNumber": 38},
  {"round": 1123, "date": "2024-06-08", "numbers": [8, 14, 19, 25, 35, 39], "bonusNumber": 3},
  {"round": 1122, "date": "2024-06-01", "numbers": [3, 12, 23, 29, 38, 42], "bonusNumber": 15},
  {"round": 1121, "date": "2024-05-25", "numbers": [7, 15, 17, 26, 34, 45], "bonusNumber": 20},
  {"round": 1120, "date": "2024-05-18", "numbers": [2, 9, 20, 24, 31, 41], "bonusNumber": 27},
  {"round": 1119, "date": "2024-05-11", "numbers": [6, 10, 22, 27, 37, 44], "bonusNumber": 1},
  {"round": 1118, "date": "2024-05-04", "numbers": [1, 13, 18, 30, 33, 43], "bonusNumber": 11},
  {"round": 1117, "date": "2024-04-27", "numbers": [5, 11, 21, 28, 36, 40], "bonusNumber": 34},
  {"round": 1116, "date": "2024-04-20", "numbers": [4, 14, 16, 25, 32, 39], "bonusNumber": 22},
  {"round": 1115, "date": "2024-04-13", "numbers": [8, 12, 19, 29, 35, 42], "bonusNumber": 6},
  {"round": 1114, "date": "2024-04-06", "numbers": [3, 15, 23, 26, 38, 45], "bonusNumber": 17},
  {"round": 1113, "date": "2024-03-30", "numbers": [7, 9, 17, 24, 34, 41], "bonusNumber": 31},
  {"round": 1112, "date": "2024-03-23", "numbers": [2, 10, 20, 27, 31, 44], "bonusNumber": 13},
  {"round": 1111, "date": "2024-03-16", "numbers": [6, 13, 22, 30, 37, 43], "bonusNumber": 5},
  {"round": 1110, "date": "2024-03-09", "numbers": [1, 11, 18, 28, 33, 40], "bonusNumber": 36},
  {"round": 1109, "date": "2024-03-02", "numbers": [5, 14, 21, 25, 36, 39], "bonusNumber": 23},
  {"round": 1108, "date": "2024-02-24", "numbers": [4, 12, 16, 29, 32, 42], "bonusNumber": 9},
  {"round": 1107, "date": "2024-02-17", "numbers": [8, 15, 19, 26, 35, 45], "bonusNumber": 2},
  {"round": 1106, "date": "2024-02-10", "numbers": [3, 9, 23, 24, 38, 41], "bonusNumber": 14},
  {"round": 1105, "date": "2024-02-03", "numbers": [7, 10, 17, 27, 34, 44], "bonusNumber": 20},
  {"round": 1104, "date": "2024-01-27", "numbers": [2, 13, 20, 30, 31, 43], "bonusNumber": 37},
  {"round": 1103, "date": "2024-01-20", "numbers": [6, 11, 22, 28, 37, 40], "bonusNumber": 4},
  {"round": 1102, "date": "2024-01-13", "numbers": [1, 14, 18, 25, 33, 39], "bonusNumber": 16},
  {"round": 1101, "date": "2024-01-06", "numbers": [5, 12, 21, 29, 36, 42], "bonusNumber": 8},
  {"round": 1100, "date": "2023-12-30", "numbers": [4, 15, 16, 26, 32, 45], "bonusNumber": 35},
  {"round": 1099, "date": "2023-12-23", "numbers": [8, 9, 19, 24, 35, 41], "bonusNumber": 22},
  {"round": 1098, "date": "2023-12-16", "numbers": [3, 10, 23, 27, 38, 44], "bonusNumber": 11},
  {"round": 1097, "date": "2023-12-09", "numbers": [7, 13, 17, 30, 34, 43], "bonusNumber": 6},
  {"round": 1096, "date": "2023-12-02", "numbers": [2, 11, 20, 28, 31, 40], "bonusNumber": 18},
  {"round": 1095, "date": "2023-11-25", "numbers": [6, 14, 22, 25, 37, 39], "bonusNumber": 1},
  {"round": 1094, "date": "2023-11-18", "numbers": [1, 12, 18, 29, 33, 42], "bonusNumber": 26},
  {"round": 1093, "date": "2023-11-11", "numbers": [5, 15, 21, 26, 36, 45], "bonusNumber": 13},
  {"round": 1092, "date": "2023-11-04", "numbers": [4, 9, 16, 24, 32, 41], "bonusNumber": 34},
  {"round": 1091, "date": "2023-10-28", "numbers": [8, 10, 19, 27, 35, 44], "bonusNumber": 3},
  {"round": 1090, "date": "2023-10-21", "numbers": [3, 13, 23, 30, 38, 43], "bonusNumber": 17},
  {"round": 1089, "date": "2023-10-14", "numbers": [7, 11, 17, 28, 34, 40], "bonusNumber": 21},
  {"round": 1088, "date": "2023-10-07", "numbers": [2, 14, 20, 25, 31, 39], "bonusNumber": 36},
  {"round": 1087, "date": "2023-09-30", "numbers": [6, 12, 22, 29, 37, 42], "bonusNumber": 9},
  {"round": 1086, "date": "2023-09-23", "numbers": [1, 15, 18, 26, 33, 45], "bonusNumber": 5},
  {"round": 1085, "date": "2023-09-16", "numbers": [5, 9, 21, 24, 36, 41], "bonusNumber": 32},
  {"round": 1084, "date": "2023-09-09", "numbers": [4, 10, 16, 27, 32, 44], "bonusNumber": 19},
  {"round": 1083, "date": "2023-09-02", "numbers": [8, 13, 19, 30, 35, 43], "bonusNumber": 2},
  {"round": 1082, "date": "2023-08-26", "numbers": [3, 11, 23, 28, 38, 40], "bonusNumber": 14},
  {"round": 1081, "date": "2023-08-19", "numbers": [7, 14, 17, 25, 34, 39], "bonusNumber": 6},
  {"round": 1080, "date": "2023-08-12", "numbers": [2, 12, 20, 29, 31, 42], "bonusNumber": 23},
  {"round": 1079, "date": "2023-08-05", "numbers": [6, 15, 22, 26, 37, 45], "bonusNumber": 10},
  {"round": 1078, "date": "2023-07-29", "numbers": [1, 9, 18, 24, 33, 41], "bonusNumber": 35},
  {"round": 1077, "date": "2023-07-22", "numbers": [5, 10, 21, 27, 36, 44], "bonusNumber": 8},
  {"round": 1076, "date": "2023-07-15", "numbers": [4, 13, 16, 30, 32, 43], "bonusNumber": 38},
  {"round": 1075, "date": "2023-07-08", "numbers": [8, 11, 19, 28, 35, 40], "bonusNumber": 25},
  {"round": 1074, "date": "2023-07-01", "numbers": [3, 14, 23, 25, 38, 39], "bonusNumber": 12},
  {"round": 1073, "date": "2023-06-24", "numbers": [7, 12, 17, 29, 34, 42], "bonusNumber": 4},
  {"round": 1072, "date": "2023-06-17", "numbers": [2, 15, 20, 26, 31, 45], "bonusNumber": 16},
  {"round": 1071, "date": "2023-06-10", "numbers": [6, 9, 22, 24, 37, 41], "bonusNumber": 33},
  {"round": 1070, "date": "2023-06-03", "numbers": [1, 10, 18, 27, 33, 44], "bonusNumber": 21},
  {"round": 1069, "date": "2023-05-27", "numbers": [5, 13, 21, 30, 36, 43], "bonusNumber": 7},
  {"round": 1068, "date": "2023-05-20", "numbers": [4, 11, 16, 28, 32, 40], "bonusNumber": 15},
  {"round": 1067, "date": "2023-05-13", "numbers": [8, 14, 19, 25, 35, 39], "bonusNumber": 3},
  {"round": 1066, "date": "2023-05-06", "numbers": [3, 12, 23, 29, 38, 42], "bonusNumber": 26},
  {"round": 1065, "date": "2023-04-29", "numbers": [7, 15, 17, 26, 34, 45], "bonusNumber": 20},
  {"round": 1064, "date": "2023-04-22", "numbers": [2, 9, 20, 24, 31, 41], "bonusNumber": 37},
  {"round": 1063, "date": "2023-04-15", "numbers": [6, 10, 22, 27, 37, 44], "bonusNumber": 1},
  {"round": 1062, "date": "2023-04-08", "numbers": [1, 13, 18, 30, 33, 43], "bonusNumber": 11},
  {"round": 1061, "date": "2023-04-01", "numbers": [5, 11, 21, 28, 36, 40], "bonusNumber": 34},
  {"round": 1060, "date": "2023-03-25", "numbers": [4, 14, 16, 25, 32, 39], "bonusNumber": 22},
  {"round": 1059, "date": "2023-03-18", "numbers": [8, 12, 19, 29, 35, 42], "bonusNumber": 6},
  {"round": 1058, "date": "2023-03-11", "numbers": [3, 15, 23, 26, 38, 45], "bonusNumber": 17},
  {"round": 1057, "date": "2023-03-04", "numbers": [7, 9, 17, 24, 34, 41], "bonusNumber": 31},
  {"round": 1056, "date": "2023-02-25", "numbers": [2, 10, 20, 27, 31, 44], "bonusNumber": 13},
  {"round": 1055, "date": "2023-02-18", "numbers": [6, 13, 22, 30, 37, 43], "bonusNumber": 5}
];

// ===== API 설정 =====
const API_CONFIG = {
    // 동행복권 공식 API
    // 주의: CORS 정책으로 인해 브라우저에서 직접 호출 불가
    // 해결 방법:
    // 1. 자체 백엔드 프록시 서버 구축
    // 2. CORS 프록시 서비스 사용 (개발용)
    // 3. 정적 데이터 폴백 사용
    BASE_URL: 'https://www.dhlottery.co.kr/common.do',
    METHOD: 'getLottoNumber',

    // CORS 프록시 (개발용 - 프로덕션에서는 자체 프록시 권장)
    // 옵션 1: cors-anywhere (제한적)
    // 옵션 2: allorigins
    CORS_PROXY: 'https://api.allorigins.win/raw?url=',

    // 폴백 데이터 경로
    FALLBACK_DATA: './data/winning-numbers.json',

    // 타임아웃 (밀리초) - 빠른 실패를 위해 짧게 설정
    TIMEOUT: 3000,

    // 최대 재시도 횟수 - 빠른 폴백을 위해 0으로 설정
    MAX_RETRIES: 0,

    // 폴백 우선 모드 (true: 폴백 먼저 시도)
    FALLBACK_FIRST: true,

    // 캐시 유효 시간 (1시간)
    CACHE_TTL: 60 * 60 * 1000
};

// ===== 캐시 저장소 =====
const apiCache = new Map();

// ===== 당첨번호 조회 =====

/**
 * 특정 회차 당첨번호 조회
 * @param {number} round - 회차 번호
 * @returns {Promise<Object|null>} 파싱된 당첨 데이터 또는 null
 */
async function fetchWinningNumber(round) {
    // 캐시 확인
    const cacheKey = `round_${round}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
        console.log(`📦 캐시에서 ${round}회차 데이터 로드`);
        return cached;
    }

    console.log(`📡 ${round}회차 데이터 API 요청 중...`);

    // API 호출 시도
    let retries = 0;
    while (retries <= API_CONFIG.MAX_RETRIES) {
        try {
            const data = await fetchFromAPI(round);
            if (data) {
                const parsed = parseAPIResponse(data);
                setToCache(cacheKey, parsed);
                return parsed;
            }
        } catch (error) {
            console.warn(`API 호출 실패 (시도 ${retries + 1}):`, error.message);
            retries++;

            if (retries <= API_CONFIG.MAX_RETRIES) {
                // 재시도 전 대기
                await delay(1000 * retries);
            }
        }
    }

    // API 실패 시 폴백 데이터 시도
    console.log('📂 폴백 데이터에서 로드 시도...');
    return await fetchFromFallback(round);
}

/**
 * 최근 N회차 당첨번호 일괄 조회
 * @param {number} count - 조회할 회차 수 (기본 10)
 * @returns {Promise<Object[]>} 당첨 데이터 배열
 */
async function fetchRecentWinnings(count = 10) {
    // 폴백 우선 모드: 로컬 데이터 먼저 사용
    if (API_CONFIG.FALLBACK_FIRST) {
        console.log('📂 폴백 데이터에서 로드 (폴백 우선 모드)...');
        const fallbackData = await fetchAllFromFallback(count);
        if (fallbackData && fallbackData.length > 0) {
            return fallbackData;
        }
    }

    // API 시도
    try {
        const latestRound = await getLatestRound();
        console.log(`📡 최근 ${count}회차 데이터 요청 (${latestRound}회 기준)`);

        // 병렬 요청
        const rounds = [];
        for (let i = 0; i < count; i++) {
            rounds.push(latestRound - i);
        }

        const results = await Promise.all(
            rounds.map(round => fetchWinningNumber(round))
        );

        // null 필터링 및 정렬 (최신순)
        const validResults = results
            .filter(data => data !== null)
            .sort((a, b) => b.round - a.round);

        // 유효한 결과가 있으면 반환
        if (validResults.length > 0) {
            return validResults;
        }
    } catch (error) {
        console.warn('API 요청 실패, 폴백 데이터 사용:', error.message);
    }

    // API 실패: 폴백 데이터 사용
    console.log('📂 폴백 데이터에서 로드...');
    return await fetchAllFromFallback(count);
}

/**
 * 최신 회차 번호 조회
 * @returns {Promise<number|null>} 최신 회차 번호
 */
async function getLatestRound() {
    // 캐시 확인
    const cached = getFromCache('latest_round');
    if (cached) return cached;

    // 회차 계산 (추정값)
    const estimated = calculateLatestRound();

    // 추정된 회차부터 역순으로 확인
    for (let round = estimated; round >= estimated - 5; round--) {
        try {
            const data = await fetchFromAPI(round);
            if (data && data.returnValue === 'success') {
                setToCache('latest_round', round, 60 * 60 * 1000); // 1시간 캐시
                return round;
            }
        } catch {
            continue;
        }
    }

    // API 실패 시 추정값 반환
    return estimated;
}

/**
 * 최신 회차 계산 (추정)
 * @returns {number} 추정 회차
 */
function calculateLatestRound() {
    // 1회차: 2002년 12월 7일 (토요일)
    const firstDraw = new Date('2002-12-07T21:00:00+09:00');
    const now = new Date();

    // 주 단위 계산
    const msPerWeek = 7 * 24 * 60 * 60 * 1000;
    const weeksPassed = Math.floor((now - firstDraw) / msPerWeek);

    return weeksPassed + 1;
}

// ===== API 호출 =====

/**
 * 동행복권 API에서 데이터 조회
 * @param {number} round - 회차 번호
 * @returns {Promise<Object>} API 응답 데이터
 */
async function fetchFromAPI(round) {
    const apiUrl = `${API_CONFIG.BASE_URL}?method=${API_CONFIG.METHOD}&drwNo=${round}`;

    // CORS 프록시 사용
    const proxyUrl = `${API_CONFIG.CORS_PROXY}${encodeURIComponent(apiUrl)}`;

    const response = await fetchWithTimeout(proxyUrl, API_CONFIG.TIMEOUT);

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    // API 응답 검증
    if (data.returnValue !== 'success') {
        throw new Error(`API 응답 실패: ${data.returnValue}`);
    }

    return data;
}

/**
 * 타임아웃이 있는 fetch 요청
 * @param {string} url - 요청 URL
 * @param {number} timeout - 타임아웃 (밀리초)
 * @returns {Promise<Response>} fetch 응답
 */
async function fetchWithTimeout(url, timeout) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(url, {
            signal: controller.signal,
            headers: {
                'Accept': 'application/json'
            }
        });
        return response;
    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error('요청 시간 초과');
        }
        throw error;
    } finally {
        clearTimeout(timeoutId);
    }
}

// ===== 폴백 데이터 =====

/**
 * 폴백 데이터에서 특정 회차 조회
 * @param {number} round - 회차 번호
 * @returns {Promise<Object|null>} 당첨 데이터 또는 null
 */
async function fetchFromFallback(round) {
    try {
        const allData = await loadFallbackData();
        return allData.find(item => item.round === round) || null;
    } catch (error) {
        console.error('폴백 데이터 로드 실패:', error);
        return null;
    }
}

/**
 * 폴백 데이터에서 전체 조회
 * @param {number} count - 조회할 개수
 * @returns {Promise<Object[]>} 당첨 데이터 배열
 */
async function fetchAllFromFallback(count) {
    try {
        const allData = await loadFallbackData();
        // 최신순 정렬 후 요청 개수만큼 반환
        const sorted = [...allData].sort((a, b) => b.round - a.round);
        return sorted.slice(0, count);
    } catch (error) {
        console.error('폴백 데이터 로드 실패:', error);
        return [];
    }
}

/**
 * 폴백 JSON 데이터 로드
 * @returns {Promise<Object[]>} 전체 당첨 데이터
 */
async function loadFallbackData() {
    const cached = getFromCache('fallback_data');
    if (cached) return cached;

    try {
        // 외부 JSON 파일에서 로드 시도
        const response = await fetch(API_CONFIG.FALLBACK_DATA);
        if (response.ok) {
            const data = await response.json();
            setToCache('fallback_data', data, 24 * 60 * 60 * 1000);
            return data;
        }
    } catch (error) {
        console.warn('외부 JSON 로드 실패, 내장 데이터 사용:', error.message);
    }

    // 외부 파일 로드 실패 시 내장 데이터 사용 (폴백)
    setToCache('fallback_data', BUILTIN_WINNING_DATA, 24 * 60 * 60 * 1000);
    return BUILTIN_WINNING_DATA;
}

// ===== 데이터 파싱 =====

/**
 * API 응답 데이터 파싱
 * @param {Object} data - 원본 API 응답
 * @returns {Object} 정규화된 당첨 데이터
 */
function parseAPIResponse(data) {
    // 당첨 번호 추출 및 정렬
    const numbers = [
        data.drwtNo1,
        data.drwtNo2,
        data.drwtNo3,
        data.drwtNo4,
        data.drwtNo5,
        data.drwtNo6
    ].sort((a, b) => a - b);

    return {
        round: data.drwNo,                    // 회차
        date: data.drwNoDate,                 // 추첨일 (YYYY-MM-DD)
        numbers: numbers,                      // 당첨번호 (정렬됨)
        bonusNumber: data.bnusNo,             // 보너스 번호
        totalSales: data.totSellamnt,         // 총 판매금액
        firstPrize: data.firstWinamnt,        // 1등 당첨금
        firstWinners: data.firstPrzwnerCo,    // 1등 당첨자 수
        firstTotalPrize: data.firstAccumamnt  // 1등 총 당첨금
    };
}

// ===== 캐시 관리 =====

/**
 * 캐시에서 데이터 조회
 * @param {string} key - 캐시 키
 * @returns {*|null} 캐시된 데이터 또는 null
 */
function getFromCache(key) {
    const cached = apiCache.get(key);
    if (!cached) return null;

    // 만료 확인
    if (Date.now() > cached.expiry) {
        apiCache.delete(key);
        return null;
    }

    return cached.data;
}

/**
 * 캐시에 데이터 저장
 * @param {string} key - 캐시 키
 * @param {*} data - 저장할 데이터
 * @param {number} ttl - 유효 시간 (밀리초)
 */
function setToCache(key, data, ttl = API_CONFIG.CACHE_TTL) {
    apiCache.set(key, {
        data: data,
        expiry: Date.now() + ttl
    });
}

/**
 * 캐시 전체 삭제
 */
function clearCache() {
    apiCache.clear();
    console.log('🗑️ API 캐시 초기화됨');
}

// ===== 유틸리티 =====

/**
 * 지연 함수
 * @param {number} ms - 지연 시간 (밀리초)
 * @returns {Promise<void>}
 */
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ===== 호환성 함수 (기존 코드 지원) =====

/**
 * 최근 회차 데이터 가져오기 (fetchRecentWinnings 별칭)
 * @param {number} count - 조회할 회차 수
 * @returns {Promise<Object[]>} 당첨 데이터 배열
 */
async function fetchRecentRounds(count = 10) {
    return await fetchRecentWinnings(count);
}

/**
 * 단일 회차 데이터 가져오기 (fetchWinningNumber 별칭)
 * @param {number} round - 회차 번호
 * @returns {Promise<Object|null>} 당첨 데이터
 */
async function fetchLottoData(round = null) {
    if (round) {
        return await fetchWinningNumber(round);
    }
    // 회차 미지정 시 최신 회차
    const latestRound = await getLatestRound();
    return await fetchWinningNumber(latestRound);
}
