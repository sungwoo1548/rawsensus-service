/**
 * 설문 검증 스크립트 v2 (V1~V8)
 *
 * v2 변경사항 (학술 기반):
 *   - V1: 가중치 범위 -15 ~ +15
 *   - V2: 요인 단순구조 — 정확히 2개 축만 non-zero, primary_axes 일치 검증
 *   - V3: 선택지 균형 — 축별 합 절대값 ≤ 10
 *   - V4: 전체 커버리지 — 6축 각각 3~4회 등장
 *   - V5: 극단 스코어 — 5~95 범위
 *   - V6: 구조 검증 (필드 + 타입)
 *   - V7: 문항 변별력 — 선택지 간 가중치 spread
 *   - V8: 사회적 바람직성 — 단일 선택지가 모든 측정 축에서 양극 독점 금지
 *
 * 사용법:
 *   npm run validate                           ← questions/ 하위 전체 검증
 *   npm run validate -- questions/seed/2026-W16-seed.json  ← 특정 파일
 */

import { readFileSync, readdirSync, statSync } from "fs";
import { resolve, dirname, relative } from "path";
import { fileURLToPath } from "url";
import type {
  TestSetData,
  Weights,
  Axis,
  ValidationResult,
} from "./types.js";
import { AXES } from "./types.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

// ─── Validation Rules ───

/** V1: 가중치 범위 (-15 ~ +15) */
function v1_weightRange(data: TestSetData): ValidationResult {
  const violations: string[] = [];

  for (const q of data.questions) {
    for (const opt of q.options) {
      for (const axis of AXES) {
        const w = opt.weights[axis];
        if (w < -15 || w > 15) {
          violations.push(
            `${q.id} "${opt.text.slice(0, 15)}..." ${axis}=${w}`
          );
        }
      }
    }
  }

  return {
    rule: "V1",
    pass: violations.length === 0,
    message: "가중치 범위 (-15 ~ +15)",
    details: violations.length > 0 ? violations : undefined,
  };
}

/** V2: 요인 단순구조 — 정확히 2개 축만 non-zero, primary_axes 일치 */
function v2_simpleStructure(data: TestSetData): ValidationResult {
  const violations: string[] = [];

  for (const q of data.questions) {
    // 모든 선택지에서 non-zero인 축들의 union
    const nonZeroAxes = new Set<Axis>();
    for (const opt of q.options) {
      for (const axis of AXES) {
        if (opt.weights[axis] !== 0) nonZeroAxes.add(axis);
      }
    }

    // 정확히 2개 축만 non-zero여야 함
    if (nonZeroAxes.size !== 2) {
      violations.push(
        `${q.id} non-zero 축 ${nonZeroAxes.size}개 [${[...nonZeroAxes].join(", ")}] (필요: 정확히 2개)`
      );
    }

    // primary_axes 필드가 있으면 실제 non-zero 축과 일치하는지 검증
    if (q.primary_axes) {
      const declared = new Set(q.primary_axes);
      const match =
        declared.size === 2 &&
        nonZeroAxes.size === 2 &&
        [...declared].every((a) => nonZeroAxes.has(a));
      if (!match) {
        violations.push(
          `${q.id} primary_axes [${q.primary_axes.join(", ")}] ≠ 실제 non-zero [${[...nonZeroAxes].join(", ")}]`
        );
      }
    }
  }

  return {
    rule: "V2",
    pass: violations.length === 0,
    message: "요인 단순구조 (정확히 2축, primary_axes 일치)",
    details: violations.length > 0 ? violations : undefined,
  };
}

/** V3: 선택지 균형 — 각 문항의 측정 축별 선택지 가중치 합 |sum| ≤ 10 */
function v3_optionBalance(data: TestSetData): ValidationResult {
  const warnings: string[] = [];

  for (const q of data.questions) {
    for (const axis of AXES) {
      const sum = q.options.reduce((acc, opt) => acc + opt.weights[axis], 0);
      if (Math.abs(sum) > 10) {
        warnings.push(`${q.id} ${axis} 선택지 합계=${sum} (허용: |합| ≤ 10)`);
      }
    }
  }

  return {
    rule: "V3",
    pass: warnings.length === 0,
    message: "선택지 균형 (축별 합계 |sum| ≤ 10)",
    details: warnings.length > 0 ? warnings : undefined,
  };
}

/** V4: 전체 커버리지 — 6축 각각 3~4회 등장 */
function v4_fullCoverage(data: TestSetData): ValidationResult {
  const axisCounts: Record<string, number> = {};
  for (const axis of AXES) axisCounts[axis] = 0;

  for (const q of data.questions) {
    const questionAxes = new Set<string>();
    for (const opt of q.options) {
      for (const axis of AXES) {
        if (opt.weights[axis] !== 0) questionAxes.add(axis);
      }
    }
    for (const axis of questionAxes) {
      axisCounts[axis]++;
    }
  }

  const outOfRange = AXES.filter(
    (a) => axisCounts[a] < 3 || axisCounts[a] > 4
  );

  return {
    rule: "V4",
    pass: outOfRange.length === 0,
    message: "전체 커버리지 (6축 × 3~4회)",
    details: {
      axisCounts,
      outOfRange: outOfRange.length > 0 ? outOfRange : undefined,
    },
  };
}

/** V5: 극단 스코어 방지 — 모두 같은 번호 선택 시 5~95 범위 */
function v5_extremeScore(data: TestSetData): ValidationResult {
  const violations: string[] = [];

  for (let optIdx = 0; optIdx < 4; optIdx++) {
    const scores: Record<string, number> = {};
    for (const axis of AXES) scores[axis] = 50;

    for (const q of data.questions) {
      if (q.options[optIdx]) {
        for (const axis of AXES) {
          scores[axis] += q.options[optIdx].weights[axis];
          scores[axis] = Math.max(0, Math.min(100, scores[axis]));
        }
      }
    }

    for (const axis of AXES) {
      if (scores[axis] < 5 || scores[axis] > 95) {
        violations.push(
          `모두 ${optIdx + 1}번 선택 시 ${axis}=${scores[axis]} (허용: 5~95)`
        );
      }
    }
  }

  return {
    rule: "V5",
    pass: violations.length === 0,
    message: "극단 스코어 방지 (5~95 범위)",
    details: violations.length > 0 ? violations : undefined,
  };
}

/** V6: 구조 검증 (필드 존재 + 타입) */
function v6_structure(data: TestSetData): ValidationResult {
  const violations: string[] = [];

  if (!data.week_label) violations.push("week_label 누락");
  if (!data.title) violations.push("title 누락");
  if (!data.questions || data.questions.length !== 10) {
    violations.push(`questions 수: ${data.questions?.length ?? 0} (10개 필요)`);
  }

  for (const q of data.questions || []) {
    if (!q.id) violations.push("질문 id 누락");
    if (!q.text) violations.push(`${q.id} text 누락`);
    if (!q.options || q.options.length !== 4) {
      violations.push(
        `${q.id} options 수: ${q.options?.length ?? 0} (4개 필요)`
      );
    }
    for (const opt of q.options || []) {
      if (!opt.text) violations.push(`${q.id} 선택지 text 누락`);
      if (!opt.weights) violations.push(`${q.id} 선택지 weights 누락`);
      for (const axis of AXES) {
        if (opt.weights && typeof opt.weights[axis] !== "number") {
          violations.push(`${q.id} ${axis} 값 누락/비숫자`);
        }
      }
    }
  }

  return {
    rule: "V6",
    pass: violations.length === 0,
    message: "구조 검증 (필드 존재 + 타입)",
    details: violations.length > 0 ? violations : undefined,
  };
}

/** V7: 문항 변별력 — 측정 축에서 선택지 간 spread 확인 */
function v7_itemDiscrimination(data: TestSetData): ValidationResult {
  const violations: string[] = [];

  for (const q of data.questions) {
    // 측정 축 찾기 (non-zero인 축)
    const measuredAxes = new Set<Axis>();
    for (const opt of q.options) {
      for (const axis of AXES) {
        if (opt.weights[axis] !== 0) measuredAxes.add(axis);
      }
    }

    for (const axis of measuredAxes) {
      const weights = q.options.map((opt) => opt.weights[axis]);
      const min = Math.min(...weights);
      const max = Math.max(...weights);
      const spread = max - min;

      // 최소 spread 15 이상 (e.g. -5 ~ +10, or -15 ~ +5)
      if (spread < 15) {
        violations.push(
          `${q.id} ${axis} spread=${spread} [${weights.join(",")}] (권장: ≥15)`
        );
      }

      // 모든 선택지가 같은 부호인지 확인 (양극 대표 필요)
      const hasPositive = weights.some((w) => w > 0);
      const hasNegative = weights.some((w) => w < 0);
      if (!hasPositive || !hasNegative) {
        violations.push(
          `${q.id} ${axis} 양극 미대표 [${weights.join(",")}] (+ 와 - 모두 필요)`
        );
      }
    }
  }

  return {
    rule: "V7",
    pass: violations.length === 0,
    message: "문항 변별력 (축별 spread ≥ 15, 양극 대표)",
    details: violations.length > 0 ? violations : undefined,
  };
}

/** V8: 사회적 바람직성 — 단일 선택지가 모든 측정 축에서 최대값 독점 금지 */
function v8_socialDesirability(data: TestSetData): ValidationResult {
  const warnings: string[] = [];

  for (const q of data.questions) {
    // 측정 축 찾기
    const measuredAxes: Axis[] = [];
    for (const axis of AXES) {
      const hasNonZero = q.options.some((opt) => opt.weights[axis] !== 0);
      if (hasNonZero) measuredAxes.push(axis);
    }

    if (measuredAxes.length < 2) continue;

    // 각 선택지가 모든 측정 축에서 동시에 최대 or 동시에 최소인지 확인
    for (let i = 0; i < q.options.length; i++) {
      let allMax = true;
      let allMin = true;

      for (const axis of measuredAxes) {
        const weights = q.options.map((opt) => opt.weights[axis]);
        const maxW = Math.max(...weights);
        const minW = Math.min(...weights);
        if (q.options[i].weights[axis] !== maxW) allMax = false;
        if (q.options[i].weights[axis] !== minW) allMin = false;
      }

      if (allMax) {
        warnings.push(
          `${q.id} 선택지${i + 1} "${q.options[i].text.slice(0, 15)}..." 모든 측정 축에서 최대값 (바람직성 편향 위험)`
        );
      }
      if (allMin) {
        warnings.push(
          `${q.id} 선택지${i + 1} "${q.options[i].text.slice(0, 15)}..." 모든 측정 축에서 최소값 (바람직성 편향 위험)`
        );
      }
    }
  }

  return {
    rule: "V8",
    pass: warnings.length === 0,
    message: "사회적 바람직성 (단일 선택지 양극 독점 금지)",
    details: warnings.length > 0 ? warnings : undefined,
  };
}

// ─── Runner ───

function validateFile(filePath: string): boolean {
  const relPath = relative(ROOT, filePath);
  console.log(`\n📋 검증: ${relPath}`);
  console.log("─".repeat(50));

  const raw = readFileSync(filePath, "utf-8");
  let data: TestSetData;
  try {
    data = JSON.parse(raw);
  } catch {
    console.log("  ❌ JSON 파싱 실패");
    return false;
  }

  const results = [
    v6_structure(data),
    v1_weightRange(data),
    v2_simpleStructure(data),
    v3_optionBalance(data),
    v4_fullCoverage(data),
    v5_extremeScore(data),
    v7_itemDiscrimination(data),
    v8_socialDesirability(data),
  ];

  let allPass = true;
  for (const r of results) {
    const icon = r.pass ? "✅" : "❌";
    console.log(`  ${icon} [${r.rule}] ${r.message}`);
    if (!r.pass && r.details) {
      const details = Array.isArray(r.details) ? r.details : [r.details];
      for (const d of details) {
        if (typeof d === "string") {
          console.log(`      - ${d}`);
        } else {
          console.log(`      ${JSON.stringify(d)}`);
        }
      }
      allPass = false;
    }
  }

  // 축별 통계 요약
  console.log("");
  console.log("  📊 축별 스코어 범위 (모두 같은 번호 선택 시):");
  for (let optIdx = 0; optIdx < 4; optIdx++) {
    const scores: Record<string, number> = {};
    for (const axis of AXES) scores[axis] = 50;
    for (const q of data.questions) {
      if (q.options[optIdx]) {
        for (const axis of AXES) {
          scores[axis] += q.options[optIdx].weights[axis];
          scores[axis] = Math.max(0, Math.min(100, scores[axis]));
        }
      }
    }
    const vals = AXES.map((a) => `${a.slice(0, 4)}=${scores[a]}`).join(" ");
    console.log(`    ${optIdx + 1}번: ${vals}`);
  }

  return allPass;
}

function findJsonFiles(dir: string): string[] {
  const files: string[] = [];
  if (!statSync(dir, { throwIfNoEntry: false })) return files;

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...findJsonFiles(full));
    } else if (entry.name.endsWith(".json")) {
      files.push(full);
    }
  }
  return files;
}

// ─── Main ───
function main() {
  const target = process.argv[2];
  let files: string[] = [];

  if (target) {
    files = [resolve(ROOT, target)];
  } else {
    for (const dir of ["seed", "from-source/questions", "from-statistics/questions"]) {
      files.push(...findJsonFiles(resolve(ROOT, dir)));
    }
  }

  if (files.length === 0) {
    console.log("⚠️  검증할 JSON 파일이 없습니다.");
    console.log("   먼저 npm run seed 를 실행하세요.");
    process.exit(0);
  }

  console.log(`🔍 설문 검증 v2 시작 (${files.length}개 파일)`);

  let allPass = true;
  for (const file of files) {
    if (!validateFile(file)) allPass = false;
  }

  console.log("\n" + "═".repeat(50));
  if (allPass) {
    console.log("✅ 모든 검증 통과!");
  } else {
    console.log("❌ 일부 검증 실패. 위 내용을 확인 후 수정하세요.");
    process.exit(1);
  }
}

main();
