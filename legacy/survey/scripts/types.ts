// 6축 가중치
export interface Weights {
  attachment: number;       // 애착: 안정형(+) ↔ 회피형(-)
  communication: number;    // 소통: 직진형(+) ↔ 눈치형(-)
  pace: number;             // 관계속도: 급진형(+) ↔ 느긋형(-)
  conflict: number;         // 갈등해결: 대면형(+) ↔ 냉각형(-)
  independence: number;     // 독립성: 각자형(+) ↔ 합체형(-)
  jealousy: number;         // 질투: 쿨형(+) ↔ 소유형(-)
}

export const AXES = [
  "attachment",
  "communication",
  "pace",
  "conflict",
  "independence",
  "jealousy",
] as const;

export type Axis = (typeof AXES)[number];

export interface Option {
  text: string;
  weights: Weights;
}

export interface Question {
  id: string;
  text: string;
  primary_axes?: [Axis, Axis];  // v2: 정확히 2개 축만 측정
  options: Option[];
}

export interface TestSetData {
  week_label: string;
  title: string;
  questions: Question[];
}

// 검증 결과
export interface ValidationResult {
  pass: boolean;
  rule: string;
  message: string;
  details?: unknown;
}
