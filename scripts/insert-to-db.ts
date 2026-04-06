/**
 * 검증 완료된 설문을 Supabase test_sets에 INSERT
 *
 * 사용법:
 *   npm run insert                                        ← questions/final/ 하위 전체
 *   npm run insert -- questions/seed/2026-W16-seed.json   ← 특정 파일
 *
 * 환경변수 (또는 .env):
 *   SUPABASE_URL=https://xxx.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY=sb_secret_xxx
 */

import { readFileSync, existsSync, readdirSync, statSync } from "fs";
import { resolve, dirname, relative } from "path";
import { fileURLToPath } from "url";
import type { TestSetData } from "./types.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

// ─── Config ───

function loadEnv(): Record<string, string> {
  const env: Record<string, string> = {};

  // .env 파일
  const envFile = resolve(ROOT, ".env");
  if (existsSync(envFile)) {
    for (const line of readFileSync(envFile, "utf-8").split("\n")) {
      const match = line.match(/^([A-Z_]+)=(.+)$/);
      if (match) env[match[1]] = match[2].trim();
    }
  }

  // z_credential fallback
  const credFile = resolve(ROOT, "../rawsensus-web/z_credential/supabase-account.json");
  if (existsSync(credFile)) {
    const cred = JSON.parse(readFileSync(credFile, "utf-8"));
    if (!env.SUPABASE_URL && cred.project_url) env.SUPABASE_URL = cred.project_url;
    if (!env.SUPABASE_SERVICE_ROLE_KEY && cred.secret_key) env.SUPABASE_SERVICE_ROLE_KEY = cred.secret_key;
  }

  // process.env override
  if (process.env.SUPABASE_URL) env.SUPABASE_URL = process.env.SUPABASE_URL;
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) env.SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

  return env;
}

// ─── Supabase REST API (SDK 없이) ───

async function insertTestSet(
  supabaseUrl: string,
  serviceRoleKey: string,
  data: TestSetData
): Promise<{ ok: boolean; error?: string; id?: string }> {
  // 중복 체크
  const checkRes = await fetch(
    `${supabaseUrl}/rest/v1/test_sets?week_label=eq.${encodeURIComponent(data.week_label)}&select=id,week_label`,
    {
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
      },
    }
  );
  const existing = await checkRes.json();
  if (Array.isArray(existing) && existing.length > 0) {
    return {
      ok: false,
      error: `이미 존재: ${data.week_label} (id: ${existing[0].id})`,
    };
  }

  // INSERT
  const res = await fetch(`${supabaseUrl}/rest/v1/test_sets`, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify({
      week_label: data.week_label,
      title: data.title,
      questions: data.questions,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    return { ok: false, error: `HTTP ${res.status}: ${text}` };
  }

  const result = await res.json();
  const id = Array.isArray(result) ? result[0]?.id : result?.id;
  return { ok: true, id };
}

// ─── File finder ───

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

async function main() {
  const env = loadEnv();

  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error("❌ SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY가 설정되지 않았습니다.");
    console.error("   .env 파일에 설정하거나 환경변수로 전달하세요.");
    console.error("   (또는 rawsensus-web/z_credential/supabase-account.json 참조)");
    process.exit(1);
  }

  // 대상 파일 결정
  const target = process.argv[2];
  let files: string[] = [];

  if (target) {
    files = [resolve(ROOT, target)];
  } else {
    // seed/, from-source/questions/, from-statistics/questions/ 순서로 탐색
    for (const dir of ["seed", "from-source/questions", "from-statistics/questions"]) {
      files.push(...findJsonFiles(resolve(ROOT, dir)));
    }
  }

  if (files.length === 0) {
    console.log("⚠️  INSERT할 JSON 파일이 없습니다.");
    process.exit(0);
  }

  console.log(`📦 Supabase INSERT 시작 (${files.length}개 파일)`);
  console.log(`   URL: ${env.SUPABASE_URL}`);
  console.log("");

  for (const file of files) {
    const relPath = relative(ROOT, file);
    const raw = readFileSync(file, "utf-8");
    let data: TestSetData;

    try {
      data = JSON.parse(raw);
    } catch {
      console.log(`  ❌ ${relPath}: JSON 파싱 실패`);
      continue;
    }

    console.log(`  📄 ${relPath} (${data.week_label}: ${data.title})`);

    const result = await insertTestSet(
      env.SUPABASE_URL,
      env.SUPABASE_SERVICE_ROLE_KEY,
      data
    );

    if (result.ok) {
      console.log(`     ✅ INSERT 성공 (id: ${result.id})`);
    } else {
      console.log(`     ⚠️  ${result.error}`);
    }
  }

  console.log("\n✅ 완료!");
}

main().catch((err) => {
  console.error("❌ 에러:", err.message || err);
  process.exit(1);
});
