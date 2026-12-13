# 서비스별 로그인 방법

공통 원칙: 비밀번호나 토큰을 채팅으로 받지 않는다. 공식 로그인 흐름만 쓴다.
로그인 파일은 각 도구의 기본 위치에 두고, 깃에 올리지 않는다.

## Muse

- 따로 로그인하지 않는다. Muse 구독 사용량 조회로 주간 잔여와 추가 토큰을 읽는다.

## GPT / ChatGPT (Codex CLI)

- 계정마다 프로필 폴더를 따로 만든다. 예: `profiles/codex-gpt1`, `profiles/codex-gpt2`
- 각 프로필로 `codex login --device-auth`를 실행하고, 사용자가 기기 코드를 승인한다.
- 읽을 때는 `node scripts/codex-usage.mjs <프로필 폴더> <이름>`으로 실행한다.
- 5시간 창과 주간 창의 사용 퍼센트와 초기화 시각이 나온다.

## Claude (Claude Code)

- Claude Code를 설치하고 `claude auth login` 링크를 사용자가 승인한다.
- 읽을 때는 `node scripts/claude-usage.mjs`로 실행한다.
- 5시간/주간 사용 퍼센트와 초기화 시각이 나온다.
- 듀엣 같은 프로모션 크레딧은 조회 응답에서 비어 있을 수 있다.
  비어 있으면 웹 Settings > Usage에서 확인하고, 주기적 재확인(예: 3시간마다)
  여부를 사용자가 정한다. 자동 갱신이 그 값을 빈 값으로 덮지 않게 막는다.

## Gemini (Antigravity CLI, agy)

- agy를 설치하고 첫 실행에서 Google 로그인을 사용자가 승인한다.
- `agy usage --json`의 남은 비율을 읽는다.
- 계정에 따라 주간 한도만 있고 5시간 한도가 없을 수 있다. 없는 값은 빼고 표시한다.

## Pickle (openpickle)

- junhoyeo/openpickle을 이 레포 루트에 `openpickle/` 폴더로 클론한다.
  `git clone https://github.com/junhoyeo/openpickle openpickle`
  이 폴더는 `.gitignore`에 있어서 이 레포에 다시 커밋되지 않는다.
- `scripts/pickle-usage.mjs`는 기본으로 `openpickle/ts/src/client.ts`를 불러온다.
  다른 곳에 뒀으면 `OPENPICKLE_CLIENT=<client.ts 경로>`로 지정한다.
- 휴대폰 문자 코드 로그인이 필요하다.
- 계정마다 세션 파일을 따로 둔다. 예: `~/.config/openpickle1/session.json`
- 읽을 때는 `PICKLE_SESSION_FILE=<세션 파일> node scripts/pickle-usage.mjs`로 실행한다.
- 세션 토큰은 한 곳에서만 쓴다. 다른 기기에서 가져온 경우 그쪽 복사본은 지운다.
- 문자 코드 발송이 서버 환경에서 막힐 수 있다. 그때는 개인 컴퓨터 앱에서
  로그인한 뒤 세션 파일을 옮기는 방법이 있지만, 복사본 삭제가 꼭 필요하다.

## 그 외 서비스

- 공식 CLI나 사용량 조회 방법이 있는지 먼저 찾는다.
- 없으면 억지로 만들지 말고 "연결 필요"로만 표시한다.
