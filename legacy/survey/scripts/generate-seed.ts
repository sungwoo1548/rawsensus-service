/**
 * 경로 C: LLM으로 시드 설문 생성
 *
 * 사용법:
 *   npm run seed                        ← 기본 provider (openai)
 *   npm run seed -- --provider=openai   ← OpenAI GPT-4o
 *   npm run seed -- --provider=claude   ← Anthropic Claude
 *   npm run seed -- --provider=all      ← 전체 비교 생성
 *   npm run seed -- 2026-W17            ← 특정 주차
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

// ─── Env loader ───

function loadEnv(): Record<string, string> {
  const env: Record<string, string> = { ...process.env } as Record<string, string>;
  const envFile = resolve(ROOT, ".env");
  if (existsSync(envFile)) {
    for (const line of readFileSync(envFile, "utf-8").split("\n")) {
      const match = line.match(/^([A-Z_]+)=["']?(.+?)["']?\s*$/);
      if (match && !env[match[1]]) env[match[1]] = match[2];
    }
  }
  return env;
}

// ─── Args ───

function parseArgs() {
  const args = process.argv.slice(2);
  let provider = "openai";
  let weekLabel = getCurrentWeekLabel();

  for (const arg of args) {
    if (arg.startsWith("--provider=")) {
      provider = arg.split("=")[1];
    } else if (arg.match(/^\d{4}-W\d{2}$/)) {
      weekLabel = arg;
    }
  }

  return { provider, weekLabel };
}

function getCurrentWeekLabel(): string {
  const now = new Date();
  const year = now.getFullYear();
  const jan1 = new Date(year, 0, 1);
  const days = Math.floor(
    (now.getTime() - jan1.getTime()) / (24 * 60 * 60 * 1000)
  );
  const week = Math.ceil((days + jan1.getDay() + 1) / 7);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

// ─── Prompt ───

const SYSTEM_PROMPT = `너는 심리측정학(Psychometrics) 전문가이자 상황판단검사(SJT) 설계자야.

핵심 원칙:
1. **요인 단순구조 (Simple Structure):** 각 문항은 6축 중 정확히 2개 축만 측정한다. 나머지 4축은 반드시 0이다. 이는 요인분석에서 교차적재(cross-loading)를 최소화하기 위함이다.
2. **문항 변별력 (Item Discrimination):** 4개 선택지가 해당 축에서 뚜렷하게 다른 위치를 나타내야 한다. 모든 선택지가 비슷한 가중치면 변별력이 0이다.
3. **균형 코딩 (Balanced Keying):** 한 축의 양극(+와 -)이 선택지에 균형 있게 배분되어야 한다. 4개 선택지의 축별 합이 0에 가까워야 한다.
4. **천장/바닥 효과 방지:** 10문항 전체에서 어떤 응답 패턴이든 점수가 5~95 범위에 머물러야 한다.

JSON만 출력해. 마크다운 코드블록이나 설명 텍스트 없이 순수 JSON만.`;

function getUserPrompt(weekLabel: string): string {
  return `대학생 연애 성향 분석 서비스(SJT 기반)에서 사용할 상황 제시형 질문 10문항을 만들어줘.

═══ 6축 정의 (의미분별 척도, Semantic Differential) ═══

각 축은 양극 스펙트럼이며, 초기값 50에서 시작한다:
  - attachment:    안정형(+) ↔ 회피형(-)    "정서적 친밀감에 대한 편안함"
  - communication: 직진형(+) ↔ 눈치형(-)    "감정 표현의 직접성"
  - pace:          급진형(+) ↔ 느긋형(-)    "관계 진행 속도 선호"
  - conflict:      대면형(+) ↔ 냉각형(-)    "갈등 해결 시 접근 방식"
  - independence:  각자형(+) ↔ 합체형(-)    "관계 내 개인 공간 필요도"
  - jealousy:      쿨형(+)  ↔ 소유형(-)    "파트너 사회적 관계에 대한 관용도"

═══ 문항 설계 규칙 (심리측정학 기반) ═══

[R1] 요인 단순구조: 각 문항은 정확히 2개 축만 측정한다.
     → 해당 2축에만 0이 아닌 가중치, 나머지 4축은 반드시 0.
     → 이유: 요인분석 시 교차적재(cross-loading) 최소화.

[R2] 가중치 범위: -15 ~ +15. 관련 없는 축은 반드시 0.
     → 이유: 천장/바닥 효과 방지 (10문항 × ±15 = ±150이지만,
       한 축당 관여 문항이 3~4개이므로 실제 범위 ≈ ±50 내외).

[R3] 선택지 변별력: 4개 선택지가 해당 축에서 서로 다른 방향/강도를 보여야 한다.
     → 이상적 패턴 (한 축 기준): +15, +5, -5, -15 또는 유사 분포.
     → 이유: 문항 변별도(point-biserial) 확보.

[R4] 선택지 균형: 각 문항에서 측정하는 2축 각각의 선택지 가중치 합 ≈ 0.
     → 양극 모두 대표하는 선택지 포함 (Balanced Keying).
     → 허용 범위: 축별 합 절대값 ≤ 10.

[R5] 전체 커버리지: 10문항에서 6축이 각각 최소 3회, 최대 4회 등장.
     → 10문항 × 2축 = 20슬롯 → 6축에 3~4회씩 배분.
     → 이유: 내용 타당도(Content Validity) 확보.

[R6] 극단 방지: 10문항 모두 같은 번호를 선택해도 모든 축이 5~95 범위.
     → 이유: 천장/바닥 효과(Ceiling/Floor Effect) 방지.

[R7] 상황 현실성: 대학생이 공감할 수 있는 구체적 연애 상황.
     → 첫 연애, 썸, 이별, 연락빈도, 이성친구, SNS, 기념일, 데이트 비용,
       시험기간, 졸업 후, 장거리, 가치관 차이 등.

[R8] 선택지 사회적 바람직성 통제:
     → "올바른" 답이 명확히 보이면 안 됨. 모든 선택지가 합리적이어야 함.
     → 이유: 사회적 바람직성 편향(Social Desirability Bias) 최소화.

═══ 축 배분 계획 (반드시 이 배분을 따라) ═══

q1:  attachment + communication
q2:  pace + conflict
q3:  independence + jealousy
q4:  attachment + conflict
q5:  communication + independence
q6:  pace + jealousy
q7:  attachment + independence
q8:  communication + conflict
q9:  pace + jealousy
q10: independence + attachment

═══ 출력 형식 (JSON만, 설명 없이) ═══

{
  "week_label": "${weekLabel}",
  "title": "이번 주의 연애 질문",
  "questions": [
    {
      "id": "q1",
      "text": "상황 제시 텍스트",
      "primary_axes": ["attachment", "communication"],
      "options": [
        {
          "text": "선택지 텍스트",
          "weights": { "attachment": 0, "communication": 0, "pace": 0, "conflict": 0, "independence": 0, "jealousy": 0 }
        }
      ]
    }
  ]
}`;
}

// ─── LLM Providers ───

interface LLMProvider {
  name: string;
  envKey: string;
  generate: (apiKey: string, weekLabel: string) => Promise<string>;
}

const providers: Record<string, LLMProvider> = {
  openai: {
    name: "OpenAI GPT-4o",
    envKey: "OPEN_AI_API_KEY",
    generate: async (apiKey, weekLabel) => {
      const { default: OpenAI } = await import("openai");
      const client = new OpenAI({ apiKey });

      const response = await client.chat.completions.create({
        model: "gpt-4o",
        max_tokens: 4096,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: getUserPrompt(weekLabel) },
        ],
      });

      return response.choices[0].message.content || "";
    },
  },

  claude: {
    name: "Anthropic Claude Sonnet",
    envKey: "ANTHROPIC_API_KEY",
    generate: async (apiKey, weekLabel) => {
      const { default: Anthropic } = await import("@anthropic-ai/sdk");
      const client = new Anthropic({ apiKey });

      const response = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: getUserPrompt(weekLabel) }],
      });

      return response.content[0].type === "text" ? response.content[0].text : "";
    },
  },
};

// ─── JSON 추출 ───

function extractJson(text: string): unknown {
  // ```json ... ``` 블록 추출
  const jsonMatch = text.match(/```json\s*([\s\S]*?)```/);
  const jsonStr = jsonMatch ? jsonMatch[1].trim() : text.trim();
  return JSON.parse(jsonStr);
}

// ─── 단일 provider 실행 ───

async function runProvider(
  providerKey: string,
  env: Record<string, string>,
  weekLabel: string
): Promise<boolean> {
  const provider = providers[providerKey];
  if (!provider) {
    console.error(`❌ 알 수 없는 provider: ${providerKey}`);
    console.error(`   사용 가능: ${Object.keys(providers).join(", ")}`);
    return false;
  }

  const apiKey = env[provider.envKey];
  if (!apiKey) {
    console.error(`❌ ${provider.envKey}가 설정되지 않았습니다.`);
    return false;
  }

  const outputFile = resolve(ROOT, "seed", `${weekLabel}-${providerKey}.json`);

  if (existsSync(outputFile)) {
    console.log(`  ⚠️  ${weekLabel}-${providerKey}.json 이미 존재. 건너뜀.`);
    return true;
  }

  console.log(`  📡 ${provider.name} 호출 중...`);
  const startTime = Date.now();

  try {
    const text = await provider.generate(apiKey, weekLabel);
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

    const data = extractJson(text);

    const seedDir = resolve(ROOT, "seed");
    if (!existsSync(seedDir)) mkdirSync(seedDir, { recursive: true });

    writeFileSync(outputFile, JSON.stringify(data, null, 2), "utf-8");
    console.log(`  ✅ 저장 완료: seed/${weekLabel}-${providerKey}.json (${elapsed}s)`);
    return true;
  } catch (err: any) {
    console.error(`  ❌ 실패: ${err.message}`);

    // 원본 텍스트 저장
    const rawFile = resolve(ROOT, "seed", `${weekLabel}-${providerKey}-raw.txt`);
    if (!existsSync(resolve(ROOT, "seed"))) mkdirSync(resolve(ROOT, "seed"), { recursive: true });
    try {
      writeFileSync(rawFile, String(err.message), "utf-8");
    } catch {}
    return false;
  }
}

// ─── Main ───

async function main() {
  const env = loadEnv();
  const { provider, weekLabel } = parseArgs();

  console.log(`🌱 시드 설문 생성 (${weekLabel})`);
  console.log("");

  if (provider === "all") {
    // 모든 provider 순차 실행
    console.log("🔄 전체 LLM 비교 모드");
    for (const key of Object.keys(providers)) {
      console.log(`\n── ${providers[key].name} ──`);
      await runProvider(key, env, weekLabel);
    }
    console.log("\n📊 비교하려면:");
    console.log("  npm run validate");
  } else {
    await runProvider(provider, env, weekLabel);
  }

  console.log("");
  console.log("다음 단계:");
  console.log("  npm run validate    ← 가중치 검증");
  console.log("  npm run insert      ← DB INSERT");
}

main().catch((err) => {
  console.error("❌ 에러:", err.message || err);
  process.exit(1);
});
