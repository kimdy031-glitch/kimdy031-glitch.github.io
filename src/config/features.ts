/**
 * [파일명] features.ts
 * [기능] VELOMAX 버전별 기능 활성화 관리
 *
 * V1:
 * - Gemini 보고서 해설 비활성화
 * - 규칙 기반 자동 해설 사용
 *
 * V2:
 * - Gemini API 문제 해결 후 활성화 가능
 */

// Gemini AI 보고서 해설 활성화 여부
export const ENABLE_GEMINI_REPORT = false;

// V1 규칙 기반 자동 해설 활성화 여부
export const ENABLE_RULE_BASED_REPORT = true;
