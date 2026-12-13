#!/usr/bin/env node
// Claude OAuth 사용량만 읽어 JSON 출력. 토큰은 출력하지 않는다.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

const credFile = join(homedir(), ".claude", ".credentials.json");
if (!existsSync(credFile)) {
  console.log(JSON.stringify({ provider: "claude", status: "connection_needed" }));
  process.exit(0);
}
const creds = JSON.parse(readFileSync(credFile, "utf8"));
const token = creds?.claudeAiOauth?.accessToken;
if (!token) {
  console.log(JSON.stringify({ provider: "claude", status: "connection_needed" }));
  process.exit(0);
}
const res = await fetch("https://api.anthropic.com/api/oauth/usage", {
  headers: {
    Authorization: `Bearer ${token}`,
    "anthropic-beta": "oauth-2025-04-20",
    "User-Agent": "claude-code/2.1.346",
  },
});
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
