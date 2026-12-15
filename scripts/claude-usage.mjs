#!/usr/bin/env node
// Claude OAuth 사용량만 읽어 JSON 출력. 토큰은 출력하지 않는다.
// 액세스 토큰이 만료돼 401이 오면 Claude CLI(doctor)를 한 번 실행해
// CLI가 자체 리프레시 토큰으로 갱신하게 한 뒤 다시 읽는다.
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";

const credFile = join(homedir(), ".claude", ".credentials.json");

function readToken() {
  if (!existsSync(credFile)) return null;
  const creds = JSON.parse(readFileSync(credFile, "utf8"));
  return creds?.claudeAiOauth?.accessToken ?? null;
}

async function fetchUsage(token) {
  return fetch("https://api.anthropic.com/api/oauth/usage", {
    headers: {
      Authorization: `Bearer ${token}`,
      "anthropic-beta": "oauth-2025-04-20",
      "User-Agent": "claude-code/2.1.346",
    },
  });
}

let token = readToken();
if (!token) {
  console.log(JSON.stringify({ provider: "claude", status: "connection_needed" }));
  process.exit(0);
}
let res = await fetchUsage(token);
if (res.status === 401) {
  // 만료된 액세스 토큰: CLI가 리프레시하게 하고 한 번만 재시도
  const claudeBin = join(homedir(), ".local", "bin", "claude");
  try {
    execFileSync(existsSync(claudeBin) ? claudeBin : "claude", ["doctor"], {
      stdio: "ignore",
      timeout: 60000,
    });
  } catch {}
  token = readToken();
  if (token) res = await fetchUsage(token);
}
if (!res.ok) {
  console.log(JSON.stringify({ provider: "claude", status: "error", http: res.status }));
  process.exit(0);
}
const data = await res.json();
const pick = (w) => w ? { used_percent: w.utilization, resets_at: w.resets_at } : null;
console.log(JSON.stringify({
  provider: "claude",
  status: "ok",
  five_hour: pick(data.five_hour),
  weekly: pick(data.seven_day),
  promo_credits: data.promo_credits ?? null,
  extra_usage: data.extra_usage ?? null,
  spend: data.spend ?? null,
  limits: Array.isArray(data.limits)
    ? data.limits.map((l) => ({ kind: l.kind, group: l.group, percent: l.percent, resets_at: l.resets_at, scope: l.scope ?? null }))
    : null,
  keys: Object.keys(data),
}, null, 2));
