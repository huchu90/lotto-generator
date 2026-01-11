/**
 * stats.js - 통계 분석 모듈
 * 당첨 데이터 기반 다양한 통계 계산 및 차트 렌더링
 */

// ===== 차트 인스턴스 =====
let statsChartInstance = null;

// ===== 출현 빈도 계산 =====

/**
 * 번호별 출현 빈도 계산
 * @param {Object[]} history - 당첨 데이터 배열
 * @param {number} range - 분석할 회차 수 (기본: 전체)
 * @returns {Object} 번호별 빈도 { 1: 5, 2: 3, ... }
 */
function calculateFrequency(history, range = null) {
    // 분석 대상 데이터
    const data = range ? history.slice(0, range) : history;

    // 1~45 초기화
    const frequency = {};
    for (let i = 1; i <= 45; i++) {
        frequency[i] = 0;
    }

    // 빈도 계산
    data.forEach(draw => {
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
 * 보너스 번호 출현 빈도 계산
 * @param {Object[]} history - 당첨 데이터 배열
 * @returns {Object} 번호별 보너스 빈도
 */
function calculateBonusFrequency(history) {
    const frequency = {};
    for (let i = 1; i <= 45; i++) {
        frequency[i] = 0;
    }

    history.forEach(draw => {
        if (draw.bonusNumber) {
            frequency[draw.bonusNumber]++;
        }
    });

    return frequency;
}

// ===== 통계 분석 함수 =====

/**
 * 전체 통계 계산
 * @param {Object[]} history - 당첨 데이터 배열
 * @returns {Object} 통계 객체
 */
function calculateStats(history) {
    if (!history || history.length === 0) {
        return null;
    }

    const frequency = calculateFrequency(history);

    return {
        numberFrequency: frequency,
        bonusFrequency: calculateBonusFrequency(history),
        hotNumbers: getHotNumbers(frequency, 10),
        coldNumbers: getColdNumbers(frequency, 10),
        overdueNumbers: getOverdueNumbers(history, 10),
        oddEvenStats: calculateOddEvenStats(history),
        sumStats: calculateSumStats(history),
        consecutiveStats: calculateConsecutiveStats(history),
        rangeDistribution: calculateRangeDistribution(history),
        totalRounds: history.length
    };
}

/**
 * 자주 나온 번호 (핫넘버)
 * @param {Object} frequency - 번호별 빈도 객체
 * @param {number} count - 반환할 개수
 * @returns {Array<{number: number, count: number}>} 핫넘버 배열
 */
function getHotNumbers(frequency, count = 10) {
    return Object.entries(frequency)
        .map(([num, cnt]) => ({ number: parseInt(num), count: cnt }))
        .sort((a, b) => b.count - a.count)
        .slice(0, count);
}

/**
 * 적게 나온 번호 (콜드넘버)
 * @param {Object} frequency - 번호별 빈도 객체
 * @param {number} count - 반환할 개수
 * @returns {Array<{number: number, count: number}>} 콜드넘버 배열
 */
function getColdNumbers(frequency, count = 10) {
    return Object.entries(frequency)
        .map(([num, cnt]) => ({ number: parseInt(num), count: cnt }))
        .sort((a, b) => a.count - b.count)
        .slice(0, count);
}

/**
 * 최근 N회 연속 미출현 번호 (장기 미출현)
 * @param {Object[]} history - 당첨 데이터 배열 (최신순 정렬)
 * @param {number} threshold - 미출현 기준 회차
 * @returns {Array<{number: number, rounds: number}>} 미출현 번호 배열
 */
function getOverdueNumbers(history, threshold = 10) {
    // 각 번호의 마지막 출현 회차 추적
    const lastSeen = {};
    for (let i = 1; i <= 45; i++) {
        lastSeen[i] = -1; // 출현 안함
    }

    // 최신순 데이터에서 출현 회차 기록
    history.forEach((draw, index) => {
        if (draw.numbers) {
            draw.numbers.forEach(num => {
                if (lastSeen[num] === -1) {
                    lastSeen[num] = index;
                }
            });
        }
    });

    // 미출현 기간 계산
    const overdue = [];
    for (let num = 1; num <= 45; num++) {
        const roundsSinceSeen = lastSeen[num] === -1
            ? history.length
            : lastSeen[num];

        if (roundsSinceSeen >= threshold) {
            overdue.push({ number: num, rounds: roundsSinceSeen });
        }
    }

    return overdue.sort((a, b) => b.rounds - a.rounds);
}

// ===== 추가 통계 =====

/**
 * 홀짝 비율 통계
 * @param {Object[]} history - 당첨 데이터 배열
 * @returns {Object} 홀짝 비율 통계
 */
function calculateOddEvenStats(history) {
    const ratios = {};
    let totalOdd = 0;
    let totalEven = 0;

    history.forEach(draw => {
        if (!draw.numbers) return;

        const oddCount = draw.numbers.filter(n => n % 2 === 1).length;
        const evenCount = 6 - oddCount;
        const key = `${oddCount}:${evenCount}`;

        ratios[key] = (ratios[key] || 0) + 1;
        totalOdd += oddCount;
        totalEven += evenCount;
    });

    return {
        distribution: ratios,
        averageOdd: (totalOdd / history.length).toFixed(2),
        averageEven: (totalEven / history.length).toFixed(2)
    };
}

/**
 * 번호 합계 통계
 * @param {Object[]} history - 당첨 데이터 배열
 * @returns {Object} 합계 통계
 */
function calculateSumStats(history) {
    const sums = history
        .filter(draw => draw.numbers)
        .map(draw => draw.numbers.reduce((a, b) => a + b, 0));

    if (sums.length === 0) return null;

    const min = Math.min(...sums);
    const max = Math.max(...sums);
    const avg = sums.reduce((a, b) => a + b, 0) / sums.length;

    // 구간별 분포
    const distribution = {
        low: sums.filter(s => s <= 100).length,      // 21-100
        medium: sums.filter(s => s > 100 && s <= 150).length,  // 101-150
        high: sums.filter(s => s > 150).length       // 151-255
    };

    return {
        min,
        max,
        average: avg.toFixed(1),
        distribution
    };
}

/**
 * 연속 번호 통계
 * @param {Object[]} history - 당첨 데이터 배열
 * @returns {Object} 연속 번호 통계
 */
function calculateConsecutiveStats(history) {
    let withConsecutive = 0;
    let withoutConsecutive = 0;
    let maxConsecutive = 0;

    history.forEach(draw => {
        if (!draw.numbers) return;

        const sorted = [...draw.numbers].sort((a, b) => a - b);
        let hasConsecutive = false;
        let currentStreak = 1;
        let maxStreak = 1;

        for (let i = 0; i < sorted.length - 1; i++) {
            if (sorted[i + 1] - sorted[i] === 1) {
                hasConsecutive = true;
                currentStreak++;
                maxStreak = Math.max(maxStreak, currentStreak);
            } else {
                currentStreak = 1;
            }
        }

        if (hasConsecutive) {
            withConsecutive++;
            maxConsecutive = Math.max(maxConsecutive, maxStreak);
        } else {
            withoutConsecutive++;
        }
    });

    return {
        withConsecutive,
        withoutConsecutive,
        percentage: ((withConsecutive / history.length) * 100).toFixed(1),
        maxConsecutive
    };
}

/**
 * 구간별 분포 (1-10, 11-20, 21-30, 31-40, 41-45)
 * @param {Object[]} history - 당첨 데이터 배열
 * @returns {Object} 구간별 평균 출현 개수
 */
function calculateRangeDistribution(history) {
    const totals = {
        '1-10': 0,
        '11-20': 0,
        '21-30': 0,
        '31-40': 0,
        '41-45': 0
    };

    history.forEach(draw => {
        if (!draw.numbers) return;

        draw.numbers.forEach(num => {
            if (num <= 10) totals['1-10']++;
            else if (num <= 20) totals['11-20']++;
            else if (num <= 30) totals['21-30']++;
            else if (num <= 40) totals['31-40']++;
            else totals['41-45']++;
        });
    });

    // 평균 계산
    const count = history.length || 1;
    return {
        '1-10': (totals['1-10'] / count).toFixed(2),
        '11-20': (totals['11-20'] / count).toFixed(2),
        '21-30': (totals['21-30'] / count).toFixed(2),
        '31-40': (totals['31-40'] / count).toFixed(2),
        '41-45': (totals['41-45'] / count).toFixed(2)
    };
}

// ===== 차트 관련 =====

/**
 * 차트 데이터 생성
 * @param {Object} stats - 통계 객체
 * @returns {Object} Chart.js 데이터 형식
 */
function prepareChartData(stats) {
    const labels = Array.from({ length: 45 }, (_, i) => i + 1);
    const data = labels.map(num => stats.numberFrequency[num] || 0);

    // 번호별 색상 배열
    const backgroundColor = labels.map(num => getChartBarColor(num, data[num - 1], data));

    return {
        labels: labels.map(n => n.toString()),
        datasets: [{
            label: '출현 횟수',
            data: data,
            backgroundColor: backgroundColor,
            borderColor: 'rgba(99, 102, 241, 0.8)',
            borderWidth: 1,
            borderRadius: 4
        }]
    };
}

/**
 * 차트 막대 색상 결정
 * @param {number} num - 번호
 * @param {number} value - 출현 횟수
 * @param {number[]} allValues - 전체 출현 횟수 배열
 * @returns {string} RGBA 색상
 */
function getChartBarColor(num, value, allValues) {
    const max = Math.max(...allValues);
    const min = Math.min(...allValues);
    const range = max - min || 1;

    // 상대적 위치 (0~1)
    const normalized = (value - min) / range;

    // 번호 범위별 기본 색상
    let hue;
    if (num <= 10) hue = 45;       // 노랑
    else if (num <= 20) hue = 220;  // 파랑
    else if (num <= 30) hue = 0;    // 빨강
    else if (num <= 40) hue = 220;  // 회색(파랑 계열)
    else hue = 145;                 // 초록

    // 밝기 조절 (빈도에 따라)
    const lightness = 40 + (normalized * 20);
    const saturation = num <= 40 && num > 30 ? 10 : 70;

    return `hsla(${hue}, ${saturation}%, ${lightness}%, 0.8)`;
}

/**
 * 통계 차트 렌더링
 * @param {Object} stats - 통계 객체
 */
function renderStatsChart(stats) {
    if (!stats || !stats.numberFrequency) {
        console.warn('통계 데이터가 없습니다.');
        return;
    }

    const canvas = document.getElementById('stats-chart');
    if (!canvas) {
        console.warn('차트 캔버스를 찾을 수 없습니다.');
        return;
    }

    const ctx = canvas.getContext('2d');

    // 기존 차트 제거
    if (statsChartInstance) {
        statsChartInstance.destroy();
    }

    // 차트 데이터 준비
    const chartData = prepareChartData(stats);

    // 차트 생성
    statsChartInstance = new Chart(ctx, {
        type: 'bar',
        data: chartData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: `번호별 출현 빈도 (최근 ${stats.totalRounds}회)`,
                    color: '#f1f5f9',
                    font: {
                        size: 14,
                        weight: '600'
                    },
                    padding: {
                        bottom: 16
                    }
                },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#f1f5f9',
                    bodyColor: '#94a3b8',
                    borderColor: '#334155',
                    borderWidth: 1,
                    padding: 10,
                    displayColors: false,
                    callbacks: {
                        title: function(context) {
                            return `번호 ${context[0].label}`;
                        },
                        label: function(context) {
                            const value = context.raw;
                            const percentage = ((value / stats.totalRounds) * 100).toFixed(1);
                            return `${value}회 출현 (${percentage}%)`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(51, 65, 85, 0.5)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a3b8',
                        font: {
                            size: 10
                        },
                        maxRotation: 0,
                        callback: function(value, index) {
                            // 5단위로 표시
                            const num = index + 1;
                            return num % 5 === 0 || num === 1 ? num : '';
                        }
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(51, 65, 85, 0.5)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a3b8',
                        font: {
                            size: 11
                        },
                        stepSize: 1,
                        precision: 0
                    }
                }
            },
            animation: {
                duration: 800,
                easing: 'easeOutQuart'
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

// ===== 가중치 계산 =====

/**
 * 번호 생성용 가중치 계산
 * @param {Object} frequency - 번호별 빈도
 * @param {string} mode - 'hot' 또는 'cold'
 * @returns {Object} 번호별 가중치
 */
function calculateWeights(frequency, mode = 'hot') {
    const entries = Object.entries(frequency)
        .map(([num, count]) => ({ number: parseInt(num), count }));

    // 정렬
    const sorted = [...entries].sort((a, b) => b.count - a.count);

    // 상위/하위 10개 추출
    const targetNumbers = mode === 'hot'
        ? sorted.slice(0, 10).map(item => item.number)
        : sorted.slice(-10).map(item => item.number);

    // 가중치 맵 생성
    const weights = {};
    for (let i = 1; i <= 45; i++) {
        weights[i] = targetNumbers.includes(i) ? 2 : 1;
    }

    return weights;
}

// ===== 유틸리티 =====

/**
 * 통계 요약 문자열 생성
 * @param {Object} stats - 통계 객체
 * @returns {string} 요약 문자열
 */
function getStatsSummary(stats) {
    if (!stats) return '';

    const hot = stats.hotNumbers.slice(0, 5).map(n => n.number).join(', ');
    const cold = stats.coldNumbers.slice(0, 5).map(n => n.number).join(', ');

    return `최근 ${stats.totalRounds}회 분석 결과:
- 핫넘버: ${hot}
- 콜드넘버: ${cold}
- 연속번호 포함 비율: ${stats.consecutiveStats.percentage}%
- 평균 합계: ${stats.sumStats?.average || 'N/A'}`;
}
