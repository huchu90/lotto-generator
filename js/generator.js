/**
 * generator.js - 로또 번호 생성 핵심 모듈
 * 다양한 알고리즘을 사용하여 로또 번호를 생성합니다.
 */

// ===== 상수 정의 =====
const LOTTO_MIN = 1;
const LOTTO_MAX = 45;
const LOTTO_COUNT = 6;

// ===== 상태 관리 객체 =====
const state = {
    mode: 'random',      // 'random' | 'hot' | 'cold'
    include: new Set(),  // 포함할 번호
    exclude: new Set(),  // 제외할 번호
    generated: [],       // 생성된 번호 (단일)
    generatedMultiple: [], // 생성된 번호 (다회차)
    history: []          // 당첨번호 데이터
};

// ===== 메인 생성 함수 =====

/**
 * 다회차 번호 생성 함수
 * @param {number} count - 생성할 게임 수 (1-10)
 * @returns {number[][]} 생성된 게임 배열
 */
function generateMultiple(count = 1) {
    const games = [];
    const validCount = Math.min(Math.max(1, count), 10);

    for (let i = 0; i < validCount; i++) {
        const numbers = generateNumbers();
        if (numbers.length === LOTTO_COUNT) {
            games.push(numbers);
        }
    }

    state.generatedMultiple = games;
    return games;
}

/**
 * 로또 번호 생성 메인 함수
 * 현재 state의 mode, include, exclude를 기반으로 번호를 생성합니다.
 * @returns {number[]} 생성된 6개의 번호 (오름차순 정렬)
 */
function generateNumbers() {
    // 포함 번호 유효성 검사 (6개 초과 불가)
    if (state.include.size > LOTTO_COUNT) {
        console.error('포함 번호가 6개를 초과할 수 없습니다.');
        return [];
    }

    // 포함 번호가 정확히 6개면 바로 반환
    if (state.include.size === LOTTO_COUNT) {
        const result = sortNumbers([...state.include]);
        state.generated = result;
        return result;
    }

    // 모드에 따라 생성 방식 분기
    let result;
    if (state.mode === 'random') {
        result = generateRandom();
    } else {
        result = generateWithWeight(state.mode);
    }

    // 상태 업데이트 및 반환
    state.generated = result;
    return result;
}

/**
 * 랜덤 번호 생성
 * @returns {number[]} 생성된 번호 배열
 */
function generateRandom() {
    // 사용 가능한 번호 풀 생성 (제외 번호 및 포함 번호 제외)
    const pool = createNumberPool();

    // 포함 번호를 결과에 먼저 추가
    const result = [...state.include];

    // 필요한 추가 번호 개수
    const neededCount = LOTTO_COUNT - result.length;

    // 풀을 셔플하고 필요한 만큼 선택
    const shuffled = shuffleArray([...pool]);
    const selected = shuffled.slice(0, neededCount);

    // 결과 합치기 및 정렬
    return sortNumbers([...result, ...selected]);
}

/**
 * 가중치 기반 번호 생성
 * @param {string} mode - 'hot' 또는 'cold'
 * @returns {number[]} 생성된 번호 배열
 */
function generateWithWeight(mode) {
    // 통계 데이터가 없으면 랜덤 생성으로 폴백
    if (state.history.length === 0) {
        console.warn('통계 데이터가 없어 랜덤 생성으로 전환합니다.');
        return generateRandom();
    }

    // 번호별 출현 빈도 계산
    const frequency = calculateFrequency();

    // 빈도순으로 정렬하여 상위/하위 10개 추출
    const sortedByFreq = Object.entries(frequency)
        .map(([num, count]) => ({ number: parseInt(num), count }))
        .sort((a, b) => b.count - a.count);

    // 상위 10개 (hot) 또는 하위 10개 (cold) 번호
    const targetNumbers = mode === 'hot'
        ? sortedByFreq.slice(0, 10).map(item => item.number)
        : sortedByFreq.slice(-10).map(item => item.number);

    // 가중치 맵 생성 (대상 번호는 2배 가중치)
    const weights = {};
    for (let i = LOTTO_MIN; i <= LOTTO_MAX; i++) {
        weights[i] = targetNumbers.includes(i) ? 2 : 1;
    }

    // 사용 가능한 번호 풀 생성
    const pool = createNumberPool();

    // 포함 번호를 결과에 먼저 추가
    const result = [...state.include];

    // 필요한 추가 번호 개수
    const neededCount = LOTTO_COUNT - result.length;

    // 가중치 기반 선택
    const selected = selectWeightedNumbers(pool, weights, neededCount);

    // 결과 합치기 및 정렬
    return sortNumbers([...result, ...selected]);
}

/**
 * 번호별 출현 빈도 계산
 * @returns {Object} 번호별 빈도 {1: 10, 2: 8, ...}
 */
function calculateFrequency() {
    const frequency = {};

    // 1~45 초기화
    for (let i = LOTTO_MIN; i <= LOTTO_MAX; i++) {
        frequency[i] = 0;
    }

    // 히스토리에서 빈도 계산
    state.history.forEach(draw => {
        if (draw.numbers && Array.isArray(draw.numbers)) {
            draw.numbers.forEach(num => {
                if (frequency[num] !== undefined) {
                    frequency[num]++;
                }
            });
        }
    });

    return frequency;
}

/**
 * 사용 가능한 번호 풀 생성
 * 제외 번호와 이미 포함된 번호를 제외한 번호 목록 반환
 * @returns {number[]} 사용 가능한 번호 배열
 */
function createNumberPool() {
    const pool = [];

    for (let i = LOTTO_MIN; i <= LOTTO_MAX; i++) {
        // 제외 번호나 이미 포함된 번호가 아닌 경우에만 풀에 추가
        if (!state.exclude.has(i) && !state.include.has(i)) {
            pool.push(i);
        }
    }

    return pool;
}

/**
 * 가중치 기반 번호 선택
 * @param {number[]} pool - 선택 가능한 번호 풀
 * @param {Object} weights - 번호별 가중치
 * @param {number} count - 선택할 개수
 * @returns {number[]} 선택된 번호 배열
 */
function selectWeightedNumbers(pool, weights, count) {
    const available = [...pool];
    const selected = [];

    for (let i = 0; i < count && available.length > 0; i++) {
        // 총 가중치 계산
        const totalWeight = available.reduce((sum, num) => sum + (weights[num] || 1), 0);

        // 랜덤 값 생성
        let random = Math.random() * totalWeight;

        // 가중치에 따라 번호 선택
        for (let j = 0; j < available.length; j++) {
            random -= (weights[available[j]] || 1);

            if (random <= 0) {
                selected.push(available[j]);
                available.splice(j, 1);
                break;
            }
        }
    }

    return selected;
}

// ===== 유틸리티 함수 =====

/**
 * 번호 범위별 색상 클래스 반환
 * @param {number} num - 로또 번호 (1-45)
 * @returns {string} CSS 클래스명
 */
function getBallColorClass(num) {
    if (num >= 1 && num <= 10) return 'ball-yellow';
    if (num >= 11 && num <= 20) return 'ball-blue';
    if (num >= 21 && num <= 30) return 'ball-red';
    if (num >= 31 && num <= 40) return 'ball-gray';
    if (num >= 41 && num <= 45) return 'ball-green';
    return '';
}

/**
 * Fisher-Yates 셔플 알고리즘
 * 배열을 무작위로 섞습니다.
 * @param {Array} arr - 섞을 배열
 * @returns {Array} 섞인 배열 (새 배열)
 */
function shuffleArray(arr) {
    const result = [...arr];

    for (let i = result.length - 1; i > 0; i--) {
        // 0부터 i까지의 랜덤 인덱스
        const j = Math.floor(Math.random() * (i + 1));
        // 요소 교환
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

/**
 * 숫자 배열 오름차순 정렬
 * @param {number[]} arr - 정렬할 배열
 * @returns {number[]} 정렬된 배열 (새 배열)
 */
function sortNumbers(arr) {
    return [...arr].sort((a, b) => a - b);
}

// ===== 상태 관리 함수 =====

/**
 * 포함 번호 추가
 * @param {number} num - 추가할 번호
 * @returns {boolean} 성공 여부
 */
function addInclude(num) {
    if (!isValidLottoNumber(num)) return false;
    if (state.include.size >= LOTTO_COUNT) return false;
    if (state.exclude.has(num)) return false;

    state.include.add(num);
    return true;
}

/**
 * 포함 번호 제거
 * @param {number} num - 제거할 번호
 * @returns {boolean} 성공 여부
 */
function removeInclude(num) {
    return state.include.delete(num);
}

/**
 * 제외 번호 추가
 * @param {number} num - 추가할 번호
 * @returns {boolean} 성공 여부
 */
function addExclude(num) {
    if (!isValidLottoNumber(num)) return false;
    if (state.include.has(num)) return false;
    // 제외 번호가 너무 많으면 6개를 뽑을 수 없음
    if (state.exclude.size >= LOTTO_MAX - LOTTO_COUNT) return false;

    state.exclude.add(num);
    return true;
}

/**
 * 제외 번호 제거
 * @param {number} num - 제거할 번호
 * @returns {boolean} 성공 여부
 */
function removeExclude(num) {
    return state.exclude.delete(num);
}

/**
 * 생성 모드 설정
 * @param {string} mode - 'random' | 'hot' | 'cold'
 * @returns {boolean} 성공 여부
 */
function setMode(mode) {
    if (['random', 'hot', 'cold'].includes(mode)) {
        state.mode = mode;
        return true;
    }
    return false;
}

/**
 * 히스토리 데이터 설정
 * @param {Object[]} data - 당첨번호 데이터 배열
 */
function setHistory(data) {
    state.history = data || [];
}

/**
 * 상태 초기화
 */
function resetState() {
    state.mode = 'random';
    state.include.clear();
    state.exclude.clear();
    state.generated = [];
    state.generatedMultiple = [];
    // history는 유지
}

// ===== 유효성 검사 함수 =====

/**
 * 번호 유효성 검사
 * @param {number} num - 검사할 번호
 * @returns {boolean} 유효 여부
 */
function isValidLottoNumber(num) {
    return Number.isInteger(num) && num >= LOTTO_MIN && num <= LOTTO_MAX;
}

/**
 * 번호 배열 유효성 검사
 * @param {number[]} numbers - 검사할 번호 배열
 * @returns {boolean} 유효 여부
 */
function isValidLottoSet(numbers) {
    // 6개인지 확인
    if (!Array.isArray(numbers) || numbers.length !== LOTTO_COUNT) return false;

    // 모든 번호가 유효한지 확인
    if (!numbers.every(isValidLottoNumber)) return false;

    // 중복이 없는지 확인
    const uniqueNumbers = new Set(numbers);
    return uniqueNumbers.size === LOTTO_COUNT;
}

// ===== 테스트 함수 =====

/**
 * 모든 테스트 실행
 * 개발 환경에서 콘솔에서 runAllTests()로 실행
 */
function runAllTests() {
    console.log('===== 로또 번호 생성기 테스트 시작 =====\n');

    let passed = 0;
    let failed = 0;

    // 테스트 1: 기본 생성 테스트
    console.log('테스트 1: 기본 생성');
    resetState();
    const test1 = generateNumbers();
    const test1Pass = test1.length === 6 &&
                      test1.every(n => n >= 1 && n <= 45) &&
                      new Set(test1).size === 6;
    console.log(`  결과: [${test1.join(', ')}]`);
    console.log(`  6개 번호, 1-45 범위, 중복 없음: ${test1Pass ? '통과' : '실패'}`);
    test1Pass ? passed++ : failed++;

    // 테스트 2: 포함 번호 테스트
    console.log('\n테스트 2: 포함 번호 [1, 2, 3]');
    resetState();
    addInclude(1);
    addInclude(2);
    addInclude(3);
    const test2 = generateNumbers();
    const test2Pass = test2.includes(1) && test2.includes(2) && test2.includes(3);
    console.log(`  결과: [${test2.join(', ')}]`);
    console.log(`  1, 2, 3 포함 여부: ${test2Pass ? '통과' : '실패'}`);
    test2Pass ? passed++ : failed++;

    // 테스트 3: 제외 번호 테스트
    console.log('\n테스트 3: 제외 번호 [44, 45]');
    resetState();
    addExclude(44);
    addExclude(45);
    const test3 = generateNumbers();
    const test3Pass = !test3.includes(44) && !test3.includes(45);
    console.log(`  결과: [${test3.join(', ')}]`);
    console.log(`  44, 45 미포함 여부: ${test3Pass ? '통과' : '실패'}`);
    test3Pass ? passed++ : failed++;

    // 테스트 4: 포함 번호 6개 테스트
    console.log('\n테스트 4: 포함 번호 6개 [5, 10, 15, 20, 25, 30]');
    resetState();
    [5, 10, 15, 20, 25, 30].forEach(n => addInclude(n));
    const test4 = generateNumbers();
    const test4Pass = JSON.stringify(sortNumbers(test4)) === JSON.stringify([5, 10, 15, 20, 25, 30]);
    console.log(`  결과: [${test4.join(', ')}]`);
    console.log(`  정확히 해당 번호만 반환: ${test4Pass ? '통과' : '실패'}`);
    test4Pass ? passed++ : failed++;

    // 테스트 5: 오름차순 정렬 테스트
    console.log('\n테스트 5: 오름차순 정렬');
    resetState();
    const test5 = generateNumbers();
    const test5Pass = test5.every((n, i) => i === 0 || n > test5[i - 1]);
    console.log(`  결과: [${test5.join(', ')}]`);
    console.log(`  오름차순 정렬 여부: ${test5Pass ? '통과' : '실패'}`);
    test5Pass ? passed++ : failed++;

    // 테스트 6: 색상 클래스 테스트
    console.log('\n테스트 6: 색상 클래스');
    const colorTests = [
        { num: 5, expected: 'ball-yellow' },
        { num: 15, expected: 'ball-blue' },
        { num: 25, expected: 'ball-red' },
        { num: 35, expected: 'ball-gray' },
        { num: 45, expected: 'ball-green' }
    ];
    let colorPass = true;
    colorTests.forEach(({ num, expected }) => {
        const result = getBallColorClass(num);
        const pass = result === expected;
        console.log(`  ${num} -> ${result} (예상: ${expected}): ${pass ? '통과' : '실패'}`);
        if (!pass) colorPass = false;
    });
    colorPass ? passed++ : failed++;

    // 테스트 7: Fisher-Yates 셔플 테스트
    console.log('\n테스트 7: Fisher-Yates 셔플');
    const original = [1, 2, 3, 4, 5];
    const shuffled = shuffleArray(original);
    const test7Pass = shuffled.length === 5 &&
                      new Set(shuffled).size === 5 &&
                      shuffled.every(n => original.includes(n));
    console.log(`  원본: [${original.join(', ')}]`);
    console.log(`  셔플: [${shuffled.join(', ')}]`);
    console.log(`  길이/요소 보존: ${test7Pass ? '통과' : '실패'}`);
    test7Pass ? passed++ : failed++;

    // 결과 요약
    console.log('\n===== 테스트 결과 =====');
    console.log(`통과: ${passed} / 전체: ${passed + failed}`);
    console.log(`${failed === 0 ? '모든 테스트 통과!' : `${failed}개 테스트 실패`}`);

    // 상태 초기화
    resetState();

    return { passed, failed };
}
