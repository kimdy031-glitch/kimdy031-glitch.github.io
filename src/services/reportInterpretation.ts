/**
 * [파일명] reportInterpretation.ts
 *
 * [파일 목적]
 * VELOMAX V1의 규칙 기반 자동 분석 해설 엔진
 *
 * [주요 기능]
 * 1. 핵심 한 줄 요약
 * 2. 근력 변화 추세 분석
 * 3. e1RM 활용 방법 및 가치 설명
 * 4. 회귀직선 일치도(R²) 및 기울기 해석
 *
 * Gemini API를 사용하지 않으며,
 * 측정 데이터만으로 분석 문장을 자동 생성합니다.
 */

import { calculateRecommendedLoads } from './analysis';

import type {
  MeasurementRecord,
} from '../types/domain';


/**
 * [인터페이스]
 * 자동 해설 결과의 데이터 구조
 */
export interface RuleBasedInterpretation {
  headline: string;
  trend: string;
  training: string;
  regression: string;
}


/**
 * [함수]
 * 중량을 소수점 첫째 자리까지 표시합니다.
 */
function formatKg(value: number): string {
  return value.toFixed(1);
}


/**
 * [함수]
 * 이전 기록과 현재 기록을 비교하여
 * 추정 최대근력 변화 추세를 분석합니다.
 */
function createTrendInterpretation(
  current: MeasurementRecord,
  previous?: MeasurementRecord
): string {

  const currentE1rm = current.e1rmKg;

  // 이전 측정 기록이 없으면 첫 측정 안내 출력
  if (!previous || previous.e1rmKg <= 0) {

    return (
      `현재 추정 최대근력은 ${formatKg(currentE1rm)}kg입니다. ` +
      `이번 측정값이 첫 번째 근력 기록으로 저장되었습니다. ` +
      `이후 동일 종목을 다시 측정하면 e1RM 변화량과 변화율을 비교할 수 있습니다.`
    );

  }

  // 이전 측정값
  const previousE1rm = previous.e1rmKg;

  // 추정 최대근력 변화량
  const differenceKg = currentE1rm - previousE1rm;

  // 추정 최대근력 변화율
  const differencePercent =
    (differenceKg / previousE1rm) * 100;

  // 추정 근력 상승
  if (differenceKg > 0) {

    return (
      `직전 측정의 추정 최대근력 ${formatKg(previousE1rm)}kg에서 ` +
      `현재 ${formatKg(currentE1rm)}kg으로 증가했습니다. ` +
      `추정 최대근력은 ${formatKg(differenceKg)}kg ` +
      `(${differencePercent.toFixed(1)}%) 상승했으며, ` +
      `이전 기록보다 높은 근력 수준을 나타냈습니다.`
    );

  }

  // 추정 근력 감소
  if (differenceKg < 0) {

    return (
      `직전 측정의 추정 최대근력 ${formatKg(previousE1rm)}kg에서 ` +
      `현재 ${formatKg(currentE1rm)}kg으로 변화했습니다. ` +
      `추정 최대근력은 ${formatKg(Math.abs(differenceKg))}kg ` +
      `(${Math.abs(differencePercent).toFixed(1)}%) 감소했습니다.`
    );

  }

  // 이전 기록과 동일한 경우
  return (
    `현재 추정 최대근력은 ${formatKg(currentE1rm)}kg으로, ` +
    `직전 측정과 동일한 수준을 유지했습니다.`
  );

}


/**
 * [함수]
 * e1RM을 기반으로 운동 목적별 권장 중량을
 * 자동으로 계산하고 해석합니다.
 */
function createTrainingInterpretation(
  current: MeasurementRecord
): string {

  // 기존 VELOMAX 분석 엔진의 권장 중량 계산 함수 재사용
  const zones = calculateRecommendedLoads(current.e1rmKg);

  // 최대근력 운동 구간
  const strength = zones.find(
    (zone) => zone.id === 'strength'
  );

  // 근비대 운동 구간
  const hypertrophy = zones.find(
    (zone) => zone.id === 'hypertrophy'
  );

  // 운동 목적별 추천 중량 문장
  const strengthText = strength
    ? `최대근력 향상에는 ${formatKg(strength.minLoadKg)}~${formatKg(strength.maxLoadKg)}kg`
    : '';

  const hypertrophyText = hypertrophy
    ? `근비대 훈련에는 ${formatKg(hypertrophy.minLoadKg)}~${formatKg(hypertrophy.maxLoadKg)}kg`
    : '';

  return (
    `현재 추정 최대근력 ${formatKg(current.e1rmKg)}kg을 기준으로 ` +
    `개인별 운동 목적에 맞는 훈련 중량을 설정할 수 있습니다. ` +
    `${strengthText}, ${hypertrophyText}의 중량 범위가 산출되었습니다. ` +
    `이러한 결과는 개인의 근력 수준에 맞춘 훈련 계획 수립과 ` +
    `점진적 과부하 적용에 활용할 수 있습니다.`
  );

}


/**
 * [함수]
 * 선형회귀의 결정계수(R²)와 기울기를 해석합니다.
 */
function createRegressionInterpretation(
  current: MeasurementRecord
): string {

  // 회귀식 결정계수
  const r2 = current.regression.r2;

  // 회귀식 기울기
  const slope = current.regression.slope;

  // 중량 10kg 증가 시 예측되는 MCV 변화량
  const velocityChangePer10Kg = slope * 10;

  // R² 수준에 따른 해석 문구
  let fitDescription = '';

  if (r2 >= 0.95) {

    fitDescription =
      '측정된 중량과 속도 데이터가 회귀직선에 매우 높은 적합도를 보였습니다.';

  } else if (r2 >= 0.80) {

    fitDescription =
      '측정된 중량과 속도 데이터가 회귀직선에 높은 적합도를 보였습니다.';

  } else {

    fitDescription =
      '측정된 중량과 속도 데이터의 선형적 관계를 확인했습니다.';

  }

  // 중량 증가에 따른 속도 변화 해석
  const slopeDescription =
    velocityChangePer10Kg < 0
      ? (
          `운동 중량이 10kg 증가할 때 ` +
          `평균 구심성 속도(MCV)는 약 ` +
          `${Math.abs(velocityChangePer10Kg).toFixed(3)}m/s 감소하는 관계를 보였습니다.`
        )
      : (
          `운동 중량이 10kg 증가할 때 ` +
          `평균 구심성 속도(MCV)는 약 ` +
          `${velocityChangePer10Kg.toFixed(3)}m/s 증가하는 관계를 보였습니다.`
        );

  return (
    `결정계수 R²는 ${r2.toFixed(3)}으로, ` +
    `${fitDescription} ` +
    `부하–속도 회귀식의 기울기는 ` +
    `${slope.toFixed(4)}(m/s)/kg입니다. ` +
    `${slopeDescription}`
  );

}


/**
 * [메인 함수]
 * 현재 측정값과 이전 측정값을 활용하여
 * VELOMAX 결과보고서용 자동 해설을 생성합니다.
 */
export function generateRuleBasedInterpretation(
  current: MeasurementRecord,
  previous?: MeasurementRecord
): RuleBasedInterpretation {

  const exerciseName =
    current.exercise === 'squat'
      ? '스쿼트'
      : '데드리프트';

  // 근력 변화 추세 분석
  const trend = createTrendInterpretation(
    current,
    previous
  );

  // 목적별 운동 중량 해석
  const training = createTrainingInterpretation(current);

  // 회귀식 해석
  const regression = createRegressionInterpretation(current);

  // 핵심 한 줄 요약
  let headline = '';

  if (previous && previous.e1rmKg > 0) {

    const diff = current.e1rmKg - previous.e1rmKg;

    if (diff > 0) {

      headline =
        `${exerciseName} 추정 최대근력은 ` +
        `${formatKg(current.e1rmKg)}kg으로, ` +
        `직전 측정 대비 ${formatKg(diff)}kg 상승했습니다.`;

    } else if (diff < 0) {

      headline =
        `${exerciseName} 추정 최대근력은 ` +
        `${formatKg(current.e1rmKg)}kg으로, ` +
        `직전 측정 대비 ${formatKg(Math.abs(diff))}kg 감소했습니다.`;

    } else {

      headline =
        `${exerciseName} 추정 최대근력은 ` +
        `${formatKg(current.e1rmKg)}kg으로, ` +
        `직전 측정 수준을 유지했습니다.`;

    }

  } else {

    headline =
      `${exerciseName} 추정 최대근력은 ` +
      `${formatKg(current.e1rmKg)}kg으로 산출되었습니다.`;

  }

  return {
    headline,
    trend,
    training,
    regression,
  };

}
