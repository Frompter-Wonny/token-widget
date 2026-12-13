#!/usr/bin/env node
// Codex(ChatGPT) 사용량만 읽어 JSON 출력. 토큰은 출력하지 않는다.
// 사용법: node codex-usage.mjs <CODEX_HOME 폴더> <이름>
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const [home, name = "gpt"] = process.argv.slice(2);
const authFile = join(home ?? "", "auth.json");
if (!home || !existsSync(authFile)) {
  console.log(JSON.stringify({ provider: name, status: "connection_needed" }));
  process.exit(0);
}
const auth = JSON.parse(readFileSync(authFile, "utf8"));
const token = auth?.tokens?.access_token;
const accountId = auth?.tokens?.account_id;
if (!token) {
  console.log(JSON.stringify({ provider: name, status: "connection_needed" }));
  process.exit(0);
}
const res = await fetch("https://chatgpt.com/backend-api/wham/usage", {
  headers: {
    Authorization: `Bearer ${token}`,
    ...(accountId ? { "ChatGPT-Account-Id": accountId } : {}),
    "User-Agent": "codex-cli",
  },
});
if (!res.ok) {
  console.log(JSON.stringify({ provider: name, status: "error", http: res.status }));
  process.exit(0);
}
const data = await res.json();
const win = (w) => w ? {
  used_percent: w.used_percent,
  reset_at: w.reset_at ? new Date(w.reset_at * 1000).toISOString() : null,
  limit_window_seconds: w.limit_window_seconds ?? null,
} : null;
const rl = data.rate_limit ?? {};
console.log(JSON.stringify({
  provider: name,
  status: "ok",
  plan_type: data.plan_type ?? null,
  five_hour: win(rl.primary_window),
  weekly: win(rl.secondary_window),
  credits: data.credits ?? null,
  keys: Object.keys(data),
}, null, 2));
