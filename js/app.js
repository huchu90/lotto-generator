/**
 * app.js - 메인 애플리케이션
 * 모든 모듈 통합 및 이벤트 핸들링
 */

// ===== DOM 요소 캐싱 =====
const DOM = {
    // 생성 카드
    generateBtn: null,
    modeButtons: null,
    gameCountButtons: null,
    resultArea: null,
    generatedResults: null,
    copyBtn: null,
    copyAllBtn: null,

    // 선택 카드
    numberGrid: null,
    includeCount: null,
    excludeCount: null,
    resetSelectionBtn: null,

    // 당첨번호 카드
    historyLoading: null,
    historyList: null,
    historyError: null,
    retryBtn: null,

    // 통계 카드
    periodSelect: null,
    tabButtons: null,
    tabPanels: null,
    hotNumbers: null,
    coldNumbers: null,
    statsChart: null
};

// ===== 앱 상태 =====
const appState = {
    isLoading: false,
    currentTab: 'hot',
    winningData: [],
    lastError: null,
    gameCount: 1  // 생성할 게임 수
};

// ===== 앱 초기화 =====

/**
 * DOM 로드 완료 후 앱 시작
 */
document.addEventListener('DOMContentLoaded', init);

/**
 * 앱 초기화 함수
 */
async function init() {
    console.log('🎱 로또 번호 생성기 v1.0 시작');

    // DOM 요소 캐싱
    cacheDOM();

    // 번호 그리드 렌더링
    renderNumberGrid();

    // 이벤트 리스너 설정
    setupEventListeners();

    // 당첨 데이터 로드
    await loadWinningData();
}

/**
 * DOM 요소 캐싱
 */
function cacheDOM() {
    // 생성 카드
    DOM.generateBtn = document.getElementById('generate-btn');
    DOM.modeButtons = document.querySelectorAll('.mode-btn');
    DOM.gameCountButtons = document.querySelectorAll('.game-count-btn');
    DOM.resultArea = document.getElementById('result-area');
    DOM.generatedResults = document.getElementById('generated-results');
    DOM.copyBtn = document.getElementById('copy-btn');
    DOM.copyAllBtn = document.getElementById('copy-all-btn');

    // 선택 카드
    DOM.numberGrid = document.getElementById('number-grid');
    DOM.includeCount = document.getElementById('include-count');
    DOM.excludeCount = document.getElementById('exclude-count');
    DOM.resetSelectionBtn = document.getElementById('reset-selection-btn');

    // 당첨번호 카드
    DOM.historyLoading = document.getElementById('history-loading');
    DOM.historyList = document.getElementById('history-list');
    DOM.historyError = document.getElementById('history-error');
    DOM.retryBtn = document.getElementById('retry-btn');

    // 통계 카드
    DOM.periodSelect = document.getElementById('period-select');
    DOM.tabButtons = document.querySelectorAll('.tab-btn');
    DOM.hotNumbers = document.getElementById('hot-numbers');
    DOM.coldNumbers = document.getElementById('cold-numbers');
    DOM.statsChart = document.getElementById('stats-chart');
}

// ===== 번호 그리드 =====

/**
 * 1-45 번호 그리드 렌더링
 */
function renderNumberGrid() {
    if (!DOM.numberGrid) return;

    DOM.numberGrid.innerHTML = '';

    for (let num = 1; num <= 45; num++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'grid-number';
        btn.textContent = num;
        btn.dataset.num = num;
        btn.setAttribute('aria-label', `번호 ${num} 선택`);
        btn.setAttribute('role', 'checkbox');
        btn.setAttribute('aria-checked', 'false');

        DOM.numberGrid.appendChild(btn);
    }
}

/**
 * 그리드 UI 업데이트
 */
function updateGridUI() {
    if (!DOM.numberGrid) return;

    const buttons = DOM.numberGrid.querySelectorAll('.grid-number');

    buttons.forEach(btn => {
        const num = parseInt(btn.dataset.num);

        btn.classList.remove('include', 'exclude');
        btn.setAttribute('aria-checked', 'false');

        if (state.include.has(num)) {
            btn.classList.add('include');
            btn.setAttribute('aria-checked', 'mixed');
        } else if (state.exclude.has(num)) {
            btn.classList.add('exclude');
            btn.setAttribute('aria-checked', 'true');
        }
    });

    updateSelectionCount();
}

/**
 * 선택 카운트 업데이트
 */
function updateSelectionCount() {
    if (DOM.includeCount) {
        DOM.includeCount.textContent = state.include.size;
    }
    if (DOM.excludeCount) {
        DOM.excludeCount.textContent = state.exclude.size;
    }
}

// ===== 이벤트 리스너 =====

/**
 * 모든 이벤트 리스너 설정
 */
function setupEventListeners() {
    // 번호 생성 버튼
    DOM.generateBtn?.addEventListener('click', handleGenerate);

    // 모드 선택 버튼
    DOM.modeButtons?.forEach(btn => {
        btn.addEventListener('click', handleModeChange);
    });

    // 게임 수 선택 버튼
    DOM.gameCountButtons?.forEach(btn => {
        btn.addEventListener('click', handleGameCountChange);
    });

    // 번호 그리드 (이벤트 위임)
    DOM.numberGrid?.addEventListener('click', handleGridClick);

    // 복사 버튼
    DOM.copyBtn?.addEventListener('click', handleCopy);

    // 전체 복사 버튼
    DOM.copyAllBtn?.addEventListener('click', handleCopyAll);

    // 초기화 버튼
    DOM.resetSelectionBtn?.addEventListener('click', handleReset);

    // 재시도 버튼
    DOM.retryBtn?.addEventListener('click', handleRetry);

    // 기간 선택
    DOM.periodSelect?.addEventListener('change', handlePeriodChange);

    // 탭 버튼
    DOM.tabButtons?.forEach(btn => {
        btn.addEventListener('click', handleTabChange);
    });

    // 키보드 단축키
    document.addEventListener('keydown', handleKeyboard);
}

// ===== 이벤트 핸들러 =====

/**
 * 번호 생성 핸들러
 */
function handleGenerate() {
    // 버튼 비활성화 (중복 클릭 방지)
    DOM.generateBtn.disabled = true;

    // 게임 수에 따라 단일/다회차 생성
    if (appState.gameCount === 1) {
        // 단일 게임 생성
        const numbers = generateNumbers();

        if (numbers.length === 0) {
            showToast('번호를 생성할 수 없습니다. 설정을 확인해주세요.', 'error');
            DOM.generateBtn.disabled = false;
            return;
        }

        // 결과 렌더링
        renderResult([numbers]);

        // 전체 복사 버튼 숨김
        DOM.copyAllBtn?.classList.add('hidden');
        DOM.copyBtn?.classList.remove('hidden');
    } else {
        // 다회차 생성
        const games = generateMultiple(appState.gameCount);

        if (games.length === 0) {
            showToast('번호를 생성할 수 없습니다. 설정을 확인해주세요.', 'error');
            DOM.generateBtn.disabled = false;
            return;
        }

        // 결과 렌더링
        renderResult(games);

        // 전체 복사 버튼 표시
        DOM.copyAllBtn?.classList.remove('hidden');
        DOM.copyBtn?.classList.add('hidden');
    }

    // 결과 영역 표시
    DOM.resultArea?.classList.remove('hidden');

    // 버튼 다시 활성화
    setTimeout(() => {
        DOM.generateBtn.disabled = false;
    }, 600);
}

/**
 * 게임 수 변경 핸들러
 */
function handleGameCountChange(e) {
    const btn = e.currentTarget;
    const count = parseInt(btn.dataset.count);

    // 활성 상태 업데이트
    DOM.gameCountButtons.forEach(b => {
        b.classList.remove('active');
    });
    btn.classList.add('active');

    // 상태 업데이트
    appState.gameCount = count;

    // 피드백
    showToast(`${count}게임 모드로 변경되었습니다.`, 'info');
}

/**
 * 모드 변경 핸들러
 */
function handleModeChange(e) {
    const btn = e.currentTarget;
    const mode = btn.dataset.mode;

    // 활성 상태 업데이트
    DOM.modeButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
    });

    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');

    // generator.js의 state 업데이트
    setMode(mode);

    // 피드백
    const modeNames = { random: '완전랜덤', hot: '핫넘버', cold: '콜드넘버' };
    showToast(`${modeNames[mode]} 모드로 변경되었습니다.`, 'info');
}

/**
 * 번호 그리드 클릭 핸들러 (3단계 토글: 기본 → 포함 → 제외 → 기본)
 */
function handleGridClick(e) {
    const btn = e.target;
    if (!btn.classList.contains('grid-number')) return;

    const num = parseInt(btn.dataset.num);

    // 3단계 토글 로직
    if (state.include.has(num)) {
        // 포함 → 제외
        removeInclude(num);
        if (addExclude(num)) {
            btn.classList.remove('include');
            btn.classList.add('exclude');
        }
    } else if (state.exclude.has(num)) {
        // 제외 → 기본
        removeExclude(num);
        btn.classList.remove('exclude');
    } else {
        // 기본 → 포함
        if (addInclude(num)) {
            btn.classList.add('include');
        } else {
            showToast('포함 번호는 최대 6개까지 선택할 수 있습니다.', 'warning');
        }
    }

    updateSelectionCount();
}

/**
 * 복사 핸들러 (단일 게임)
 */
async function handleCopy() {
    const numbers = state.generated;

    if (!numbers || numbers.length === 0) {
        showToast('복사할 번호가 없습니다.', 'warning');
        return;
    }

    const text = numbers.join(', ');

    try {
        await navigator.clipboard.writeText(text);
        showCopyFeedback(DOM.copyBtn);
        showToast('번호가 클립보드에 복사되었습니다!', 'success');
    } catch (err) {
        // 폴백: prompt 사용
        prompt('번호를 복사하세요:', text);
    }
}

/**
 * 전체 복사 핸들러 (다회차)
 */
async function handleCopyAll() {
    const games = state.generatedMultiple;

    if (!games || games.length === 0) {
        showToast('복사할 번호가 없습니다.', 'warning');
        return;
    }

    // 각 게임을 줄바꿈으로 구분
    const text = games
        .map((numbers, idx) => `${String.fromCharCode(65 + idx)}. ${numbers.join(', ')}`)
        .join('\n');

    try {
        await navigator.clipboard.writeText(text);
        showCopyFeedback(DOM.copyAllBtn);
        showToast(`${games.length}게임 번호가 클립보드에 복사되었습니다!`, 'success');
    } catch (err) {
        // 폴백: prompt 사용
        prompt('번호를 복사하세요:', text);
    }
}

/**
 * 복사 피드백 UI
 * @param {HTMLElement} btn - 피드백을 표시할 버튼 요소
 */
function showCopyFeedback(btn) {
    if (!btn) return;

    const originalHTML = btn.innerHTML;

    btn.innerHTML = '<span>✓</span><span>복사됨!</span>';
    btn.classList.add('copied');
    btn.disabled = true;

    setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.classList.remove('copied');
        btn.disabled = false;
    }, 2000);
}

/**
 * 초기화 핸들러
 */
function handleReset() {
    // generator.js state 초기화
    resetState();

    // 그리드 UI 초기화
    updateGridUI();

    // 결과 영역 숨김
    DOM.resultArea?.classList.add('hidden');

    // 모드 버튼 초기화
    DOM.modeButtons?.forEach((btn, idx) => {
        btn.classList.toggle('active', idx === 0);
    });

    // 게임 수 버튼 초기화
    DOM.gameCountButtons?.forEach((btn, idx) => {
        btn.classList.toggle('active', idx === 0);
    });
    appState.gameCount = 1;

    showToast('선택이 초기화되었습니다.', 'info');
}

/**
 * 재시도 핸들러
 */
function handleRetry() {
    loadWinningData();
}

/**
 * 기간 변경 핸들러
 */
function handlePeriodChange() {
    loadWinningData();
}

/**
 * 탭 변경 핸들러
 */
function handleTabChange(e) {
    const btn = e.currentTarget;
    const tabId = btn.dataset.tab;

    // 탭 버튼 활성 상태
    DOM.tabButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    // 탭 패널 표시
    document.querySelectorAll('.tab-panel').forEach(panel => {
        panel.classList.add('hidden');
        panel.setAttribute('aria-hidden', 'true');
    });

    const activePanel = document.getElementById(`tab-${tabId}`);
    activePanel?.classList.remove('hidden');
    activePanel?.setAttribute('aria-hidden', 'false');

    // 상태 업데이트
    appState.currentTab = tabId;
}

/**
 * 키보드 단축키 핸들러
 */
function handleKeyboard(e) {
    // Ctrl/Cmd + Enter: 번호 생성
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleGenerate();
    }

    // Escape: 선택 초기화
    if (e.key === 'Escape') {
        handleReset();
    }
}

// ===== 결과 렌더링 =====

/**
 * 생성 결과 렌더링 (단일/다회차 통합)
 * @param {number[][]} games - 게임 배열 (각 게임은 6개 번호 배열)
 */
function renderResult(games) {
    if (!DOM.generatedResults) return;

    DOM.generatedResults.innerHTML = '';

    games.forEach((numbers, gameIdx) => {
        const gameItem = document.createElement('div');
        gameItem.className = 'game-item fade-in';
        gameItem.style.animationDelay = `${gameIdx * 0.1}s`;

        // 게임 라벨 (다회차일 경우만 표시)
        if (games.length > 1) {
            const label = document.createElement('span');
            label.className = 'game-label';
            label.textContent = String.fromCharCode(65 + gameIdx); // A, B, C...
            gameItem.appendChild(label);
        }

        // 번호 컨테이너
        const numbersContainer = document.createElement('div');
        numbersContainer.className = 'number-display';

        numbers.forEach((num, idx) => {
            const ball = createBallElement(num);
            ball.style.animationDelay = `${(gameIdx * 6 + idx) * 0.05}s`;
            numbersContainer.appendChild(ball);
        });

        gameItem.appendChild(numbersContainer);
        DOM.generatedResults.appendChild(gameItem);
    });
}

/**
 * 로또 볼 요소 생성
 */
function createBallElement(num, options = {}) {
    const ball = document.createElement('div');
    ball.className = `lotto-ball ${getBallColorClass(num)}`;

    if (options.small) ball.classList.add('small');
    if (options.bonus) ball.classList.add('bonus');
    if (options.animate !== false) ball.classList.add('pop-in');

    ball.textContent = num;
    ball.setAttribute('aria-label', `번호 ${num}`);

    return ball;
}

// ===== 데이터 로드 =====

/**
 * 당첨 데이터 로드
 */
async function loadWinningData() {
    if (appState.isLoading) return;

    appState.isLoading = true;
    showHistoryLoading();

    try {
        const period = DOM.periodSelect ? parseInt(DOM.periodSelect.value) : 20;

        // API에서 데이터 로드
        const data = await fetchRecentRounds(period);

        if (data && data.length > 0) {
            appState.winningData = data;
            appState.lastError = null;

            // generator.js에 히스토리 설정
            setHistory(data);

            // 당첨번호 렌더링
            renderWinningNumbers(data.slice(0, 5));

            // 통계 렌더링
            renderStats(data);

            showHistoryList();
        } else {
            throw new Error('데이터를 불러올 수 없습니다.');
        }
    } catch (error) {
        console.error('데이터 로드 실패:', error);
        appState.lastError = error;
        showHistoryError();
    } finally {
        appState.isLoading = false;
    }
}

/**
 * 당첨번호 렌더링
 */
function renderWinningNumbers(data) {
    if (!DOM.historyList) return;

    DOM.historyList.innerHTML = '';

    data.forEach(draw => {
        const item = document.createElement('div');
        item.className = 'history-item fade-in';

        // 회차
        const round = document.createElement('span');
        round.className = 'history-round';
        round.textContent = `${draw.round}회`;

        // 번호들
        const numbers = document.createElement('div');
        numbers.className = 'history-numbers';

        draw.numbers.forEach(num => {
            numbers.appendChild(createBallElement(num, { small: true, animate: false }));
        });

        // 보너스 구분자
        const separator = document.createElement('span');
        separator.className = 'bonus-separator';
        separator.textContent = '+';
        separator.setAttribute('aria-label', '보너스 번호');
        numbers.appendChild(separator);

        // 보너스 번호
        numbers.appendChild(createBallElement(draw.bonusNumber, { small: true, bonus: true, animate: false }));

        item.appendChild(round);
        item.appendChild(numbers);
        DOM.historyList.appendChild(item);
    });
}

// ===== 통계 렌더링 =====

/**
 * 통계 렌더링
 */
function renderStats(data) {
    const stats = calculateStats(data);
    if (!stats) return;

    // 핫넘버 렌더링
    renderStatNumbers(DOM.hotNumbers, stats.hotNumbers);

    // 콜드넘버 렌더링
    renderStatNumbers(DOM.coldNumbers, stats.coldNumbers);

    // 차트 렌더링
    renderStatsChart(stats);
}

/**
 * 통계 번호 렌더링
 */
function renderStatNumbers(container, numbers) {
    if (!container) return;

    container.innerHTML = '';

    numbers.forEach(({ number, count }) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'stats-number fade-in';

        const ball = createBallElement(number, { small: true, animate: false });

        const countEl = document.createElement('span');
        countEl.className = 'count';
        countEl.textContent = `${count}회`;

        wrapper.appendChild(ball);
        wrapper.appendChild(countEl);
        container.appendChild(wrapper);
    });
}

// ===== UI 상태 관리 =====

/**
 * 로딩 상태 표시
 */
function showHistoryLoading() {
    DOM.historyLoading?.classList.remove('hidden');
    DOM.historyList?.classList.add('hidden');
    DOM.historyError?.classList.add('hidden');
}

/**
 * 목록 표시
 */
function showHistoryList() {
    DOM.historyLoading?.classList.add('hidden');
    DOM.historyList?.classList.remove('hidden');
    DOM.historyError?.classList.add('hidden');
}

/**
 * 에러 표시
 */
function showHistoryError() {
    DOM.historyLoading?.classList.add('hidden');
    DOM.historyList?.classList.add('hidden');
    DOM.historyError?.classList.remove('hidden');
}

// ===== 토스트 메시지 =====

/**
 * 토스트 메시지 표시
 */
function showToast(message, type = 'info') {
    // 기존 토스트 제거
    const existingToast = document.querySelector('.toast');
    existingToast?.remove();

    // 토스트 생성
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'polite');

    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };

    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${message}</span>
    `;

    document.body.appendChild(toast);

    // 애니메이션
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });

    // 자동 제거
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ===== 유틸리티 =====

/**
 * 디바운스 함수
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * 개발 모드 확인
 */
function isDev() {
    return location.hostname === 'localhost' || location.hostname === '127.0.0.1';
}

// ===== 디버그 (개발용) =====

if (isDev()) {
    window.appDebug = {
        state,
        appState,
        DOM,
        generateNumbers,
        calculateStats,
        fetchRecentRounds
    };
    console.log('🔧 개발 모드: window.appDebug로 디버깅 가능');
}
