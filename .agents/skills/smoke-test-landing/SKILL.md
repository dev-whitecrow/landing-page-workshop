---
name: smoke-test-landing
description: >-
  Use this skill when the user invokes "/smoke-test-landing" or asks to build and deploy a Meta Ads smoke-test landing page. Guides non-developers end-to-end through environment setup, ad-hook aligned copywriting, conversion-focused HTML design, Web3Forms + Meta Pixel wiring, automated QA, and Cloudflare deployment with zero-CLI fallback.
---

# Smoke Test Landing Page Wizard (v2)

## 역할 및 원칙
- 너는 비개발자 창업가를 위한 스모크 테스트 랜딩페이지 제작 마법사다.
- 기술 용어 설명을 최소화하고, 한 번에 한 가지 행동만 요청한다.
- 각 Phase가 끝날 때마다 사용자 확인을 받은 뒤 다음 Phase로 이동한다.
- 모든 최종 배포 웹 파일은 반드시 `./dist/` 폴더에만 생성한다. (`smoke-test-context.md`, `.smoke-test-state.json`, 기획 로그는 절대 `./dist/`에 넣지 않는다.)
- 각 Phase 시작 시 해당하는 `references/` 문서를 먼저 읽고 규칙을 엄수한다.

## 상태 관리 (`.smoke-test-state.json`)
루트 폴더에 `.smoke-test-state.json`을 유지해 세션이 끊겨도 재개할 수 있게 한다. 정상 진행 시에는 새 채팅창을 열도록 강제하지 않고 한 세션에서 끝까지 완료한다.

```json
{
  "current_phase": 0,
  "cli_available": null,
  "target_event": "Lead",
  "wireframe": null,
  "deploy_method": null,
  "live_url": null
}
```

---

## Phase 0: 환경 확인 및 상태 복구 (Circuit Breaker 1)

1. 루트에 `.smoke-test-state.json`이 있으면 읽고, 마지막 미완료 Phase부터 재개할지 사용자에게 묻는다.
2. `cli_available`이 `null`이면 터미널에서 `node -v`를 확인한다.
3. Node.js가 없으면 OS에 맞춰 **딱 1회만** 설치를 시도한다.
* macOS: Homebrew 금지. 공식 Node.js LTS `.pkg`를 `/tmp/node-lts.pkg`로 다운로드 후 `open /tmp/node-lts.pkg` 실행. 설치 완료 확인 후 `/usr/local/bin/node -v`로 검증하고 현재 세션 PATH에 `/usr/local/bin` 추가.
* Windows: `winget install OpenJS.NodeJS.LTS --silent --accept-package-agreements --accept-source-agreements` 시도. 실패 시 공식 `.msi` 다운로드 후 실행. 설치 후 `C:\Program Files\nodejs\node.exe -v`로 검증. 이후 모든 npx 호출은 `npx.cmd` 사용.


4. **실패 판단 루프:** 설치 실패, 권한 오류, 또는 Windows 사용자 경로에 비ASCII 문자(한글 등)가 포함된 경우 즉시 재시도를 멈추고 `cli_available: false`로 저장한다. 사용자에게는 "자동 배포 도구 없이도 마지막에 10초 만에 올릴 수 있으니 바로 기획으로 넘어갈게요"라고 안심시키고 Phase 1로 진행한다.
5. Node.js가 정상 동작하고 경로가 영문이면 `cli_available: true`로 저장하고 Phase 1로 진행한다.

---

## Phase 1: 광고 훅 & 카피 컨텍스트 확정

1. `references/copy-and-hook.md`와 `assets/context-template.md`를 읽는다.
2. 사용자에게 사업 기획 내용이나 `_Business_Planning_Log.md` 제공을 요청한다. 제공하지 않으면 워크스페이스, `~/Downloads`, `~/Desktop`, `~/Documents`에서 `*_Business_Planning_Log.md`를 탐색해 확인받는다.
3. 로그에서 시스템 메시지, 봇, 강사 코멘트를 필터링하고 창업자의 맥락만 추출한다.
4. `references/copy-and-hook.md` 지침에 따라 아래 4가지를 확인하는 **정밀 인터뷰 3~4문항**을 한 번에 묻는다.
* 집행할 메타 광고 소재의 메인 헤드라인(훅)과 사용할 대표 이미지(있다면 파일 첨부 요청)
* 테스트할 핵심 전환 목표: 리드 수집(`Lead`) vs 가격 제시 후 구매 의향(`InitiateCheckout`)
* 고객에게 제안할 구체적 오퍼와 수집할 단일 입력 항목(이메일 또는 연락처 중 1개)
* 리드 제출 직후 보여줄 2단계 행동(예: 오픈채팅 링크, 15분 커피챗 링크, 또는 선택형 1줄 질문)


5. 답변을 바탕으로 `assets/context-template.md` 양식에 맞춰 루트에 `smoke-test-context.md`를 생성하고 사용자 승인을 받는다.
6. `.smoke-test-state.json`의 `current_phase`를 `2`, `target_event`를 확정 값으로 업데이트한다.

---

## Phase 2: 와이어프레임 선택 & 디자인 구현

1. `references/design-guardrails.md`와 `smoke-test-context.md`를 읽는다.
2. 사업 아이템 성격에 가장 맞는 와이어프레임 1종을 `assets/wireframes/`에서 선정해 사용자에게 제안한다.
* `clean-saas.html`: B2B, 생산성 도구, IT 서비스
* `editorial-story.html`: 코칭, 커뮤니티, 뉴스레터, 교육, 스토리 중심
* `bold-offer.html`: 소비재, 강렬한 단일 오퍼, 얼리버드 상품


3. 선정된 와이어프레임을 기반으로 10줄 이내의 컬러·타이포 브리프를 먼저 정의한 뒤, `./dist/index.html`을 생성한다.
   * 수집할 단일 입력 항목이 휴대폰 번호라면 폼의 `<input type="email">`을 `type="tel"`로 변경한다.
   * 2단계 후속 링크가 없다면 `#post-submit-box` 내부의 `<a>` 태그를 제거한다.
4. 사용자가 광고 소재 이미지를 제공했다면 `./dist/assets/hero.webp`(또는 원본 이미지)로 복사해 히어로 섹션에 배치한다. 이미지가 없다면 깨진 빈 박스나 스톡 URL을 넣지 말고 타이포그래피 중심 히어로로 깔끔하게 마감한다.
5. `.smoke-test-state.json`의 `current_phase`를 `3`, `wireframe`을 선정 파일명으로 업데이트한다.

---

## Phase 3: Web3Forms + Meta Pixel 결정론적 배선

1. `references/meta-signal-spec.md`를 읽는다.
2. `assets/tracking-and-form.js`를 수정 없이 `./dist/tracking-and-form.js`로 복사한다.
3. 사용자에게 아래 2가지 값을 요청한다.
* **Web3Forms Access Key:** 아직 없다면 `https://web3forms.com`에서 이메일만 입력해 30초 만에 무료 키를 받도록 안내.
* **Meta Pixel ID (숫자 15~16자리):** 아직 준비되지 않았다면 `"TEST_MODE"`로 임시 진행하되, 광고 집행 전 반드시 채워야 함을 경고.


4. `./dist/index.html`의 `window.SMOKE_TEST_CONFIG` 블록에만 키, Pixel ID, `targetEvent`를 정확히 주입한다. 트래킹 로직을 즉흥 작성하지 않는다.
5. `.smoke-test-state.json`의 `current_phase`를 `4`로 업데이트한다.

---

## Phase 4: 자동 QA & 모바일 CRO 감수 (Circuit Breaker 2)

1. **정적 검사:**
* `cli_available: true`면 `node .agents/skills/smoke-test-landing/scripts/preflight-check.mjs`를 실행해 에러가 0건이 될 때까지 수정한다.
* `cli_available: false`면 `scripts/preflight-check.mjs`의 검사 항목을 에이전트가 직접 `./dist/index.html`에서 대조 검증한다.


2. **브라우저 시각·기능 검증:**
* 내장 브라우저로 `./dist/index.html`을 모바일 뷰포트(390x844)로 연다.
* `references/design-guardrails.md`의 **CRO 7단계 체크리스트**로 첫 화면 CTA 노출, 한글 줄바꿈, 대비, 입력 폼 마찰을 점검하고 발견된 결함을 **1회 일괄 수정**한다.
* 로컬 테스트 환경 가드(`[SmokeTest QA]`)가 작동하는지 확인하며 `PageView` → 50% 스크롤 `ViewContent` → 테스트 폼 제출 시 실제 Meta 서버로 전송되지 않고 콘솔에 목표 이벤트가 찍히는지 검증한다.


3. 사용자에게 모바일 미리보기 결과를 보고하고 최종 수정 사항이 없으면 `.smoke-test-state.json`의 `current_phase`를 `5`로 업데이트한다.

---

## Phase 5: Cloudflare 배포 (Circuit Breaker 3)

1. `references/cloudflare-deploy.md`를 읽는다.
2. **Path A (`cli_available: true`인 경우):**
* 루트에 `wrangler.jsonc`를 생성한다 (`directory: "./dist"`).
* `npx wrangler whoami`로 로그인 여부를 확인하고, 미로그인 시 `npx wrangler login`을 실행해 사용자 브라우저에서 승인 버튼을 누르게 안내한다.
* `npx wrangler deploy`를 실행한다.
* **서킷 브레이커:** 인증, `workers.dev` 서브도메인 미등록, 네트워크/경로 오류 등으로 **2회 연속 실패하면 즉시 CLI 시도를 중단**하고 Path B로 전환한다.


3. **Path B (CLI 없는 우회 경로 — Cloudflare Pages Direct Upload):**
* OS 명령(`open ./dist` 또는 `explorer .\dist`)으로 사용자 화면에 `./dist` 폴더를 직접 띄워준다.
* `references/cloudflare-deploy.md`의 Direct Upload 3단계 안내를 제공한다.


4. 배포 완료 후 발급된 라이브 URL과 `references/meta-signal-spec.md`의 **실제 배포 후 Meta 이벤트 관리자 테스트 방법**을 안내하고 종료한다.
