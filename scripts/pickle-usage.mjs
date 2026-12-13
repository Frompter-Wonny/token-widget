#!/usr/bin/env node
// OpenPickle 세션으로 Pickle 사용량(credits)만 읽어 JSON으로 출력한다.
// 세션 토큰/LiveKit 토큰은 출력하지 않는다. 로그인 전이면 연결 필요를 출력한다.
import { existsSync, readFileSync, writeFileSync, renameSync, chmodSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { homedir } from "node:os";

const sessionFile = process.env.PICKLE_SESSION_FILE
  ?? join(homedir(), ".config", "openpickle", "session.json");

if (!existsSync(sessionFile)) {
  console.log(JSON.stringify({ provider: "pickle", status: "connection_needed" }));
  process.exit(0);
}

const saved = JSON.parse(readFileSync(sessionFile, "utf8"));
if (!saved?.login_session_token) {
  console.log(JSON.stringify({ provider: "pickle", status: "connection_needed" }));
  process.exit(0);
}

// OpenPickle 클라이언트 위치: 기본값은 레포 루트의 openpickle/ 폴더.
// 다른 곳에 뒀으면 OPENPICKLE_CLIENT 환경변수로 client.ts 경로를 지정한다.
const clientPath = process.env.OPENPICKLE_CLIENT
  ?? new URL("../openpickle/ts/src/client.ts", import.meta.url).pathname;
const { PickleClient } = await import(clientPath);

const client = new PickleClient({
  loginSession: {
    token: saved.login_session_token,
    onRotate: (refresh) => {
      mkdirSync(dirname(sessionFile), { recursive: true });
      const tmp = `${sessionFile}.tmp`;
      writeFileSync(tmp, JSON.stringify({
        login_session_token: refresh.login_session_token,
        expires_at: refresh.expires_at,
      }), { mode: 0o600 });
      renameSync(tmp, sessionFile);
      chmodSync(sessionFile, 0o600);
    },
  },
});

const session = await client.startSession();
const c = session.credits;
const usedPercent = c.allowance > 0
  ? Math.min(100, Math.max(0, Math.floor(((c.allowance - c.remaining) * 100) / c.allowance)))
  : null;
console.log(JSON.stringify({
  provider: "pickle",
  status: "ok",
  used_percent: usedPercent,
  allowance: c.allowance,
  used: c.used,
  remaining: c.remaining,
  bonus: c.bonus,
  balance: c.balance,
  period: c.period,
  reset_at: c.reset_at,
  tickets: c.tickets,
  exhausted: c.exhausted,
}));
