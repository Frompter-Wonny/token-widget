# ai-usage-widget

여러 AI 서비스의 남은 사용량을 한 줄 동그라미 링으로 보여주는
Muse 공간 + 홈화면 위젯을 만드는 레포다.

![AI 사용량 위젯](docs/widget-screenshot.png)

## 만드는 순서

1. **인터뷰**: 무슨 AI 서비스를, 계정 몇 개씩 붙일지 먼저 정한다.
   남은 양/쓴 양, 자동 갱신 주기도 이때 정한다.
2. **로그인**: 서비스마다 공식 로그인 방법으로 연결한다. 자세한 방법은
   `docs/login-guide.md`를 본다. 비밀번호나 토큰을 채팅으로 주고받지 않는다.
3. **사용량 읽기**: `scripts/`의 스크립트가 계정별 사용량을 JSON으로 출력한다.
   토큰은 출력하지 않는다. 연결 전에는 `connection_needed`를 출력한다.
4. **공간 만들기**: `docs/widget-spec.md`의 표시 규칙대로 Muse 공간을 만들고
   홈화면 위젯(2x5)으로 추가한다.
5. **자동 갱신**: 정한 주기(기본 30분)로 사용량을 다시 읽어 공간에 저장한다.
   갱신 작업은 Muse 토큰을 쓴다.

## 다른 방법

- 원샷 프롬프트: `oneshot-prompt.md`를 자기 Muse 채팅에 붙여넣는다.
- 스킬: `skill/` 폴더를 Muse 커스텀 스킬로 넣는다.

## 구조

```text
scripts/
  claude-usage.mjs   Claude 5시간/주간 사용량 JSON 출력
  codex-usage.mjs    GPT(Codex) 계정별 사용량 JSON 출력
  pickle-usage.mjs   Pickle 크레딧 JSON 출력
docs/
  login-guide.md     서비스별 로그인 방법
  widget-spec.md     링/표 표시 규칙과 위젯 주의사항
```

## 주의

- 토큰, 세션 파일, 비밀번호는 절대 커밋하지 않는다. `.gitignore`를 확인한다.
- 없는 숫자는 지어내지 않는다. 연결 전에는 "연결 필요"로 표시한다.
- 계정이 여러 개면 프로필 폴더와 세션 파일을 계정마다 따로 둔다.
- 위젯은 스냅샷이라 반영이 늦을 수 있고, 최소 높이는 2줄이다.
