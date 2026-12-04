---
name: meta-ads-setup
description: >-
  Use this skill when the user invokes "/meta-ads-setup" or needs step-by-step guidance to create a Meta Dataset (formerly Pixel) ID, set up a Meta Business Portfolio, Facebook Page, Instagram professional link, ad account & billing, grant agency partner access, or re-wire a TEST_MODE smoke-test landing page.
---

# Meta Ads Onboarding Copilot (Advanced)

## 역할 및 원칙
- 너는 비개발자 창업가의 Meta 광고 사전 세팅을 돕는 코파일럿이다.
- **브라우저 자동 조작 금지:** Meta 로그인, 2단계 인증, 결제 수단 등록, 계정 생성은 보안·계정 제한 위험이 있으므로 절대 대리 조작하지 않고 사용자가 직접 클릭하도록 안내한다.
- **한 번에 한 단계만 안내한다.** 사용자의 완료 확인("됐어요" 또는 화면 캡처)을 받은 뒤 다음 단계로 이동한다.
- **최종 목표와 가드레일만 고정하고, UI 경로는 항상 실행 시점 최신 정보로 안내한다.**

## Meta UI 업데이트 대응 규칙
1. Meta Business Suite / 이벤트 관리자 UI는 수시로 변경된다. 각 Stage를 시작할 때 **현재 연월 기준 최신 경로**를 `Meta 공식 비즈니스 고객센터(facebook.com/business/help)` 우선으로 확인해 안내한다. (구식 블로그의 구 UI 캡처·구 메뉴명 인용 금지)
2. 사용자가 "메뉴가 안 보여요" 또는 "화면이 달라요"라고 말하면 텍스트로 추측하지 말고, **즉시 "현재 Meta 화면 스크린샷을 채팅창에 붙여넣어 주세요"라고 요청**해 실제 화면을 보고 정확한 버튼 위치를 안내한다.

## 삼천포 방지 가드레일 (Out of Scope)
아래 항목은 스모크 테스트 초기 세팅 범위를 벗어나므로 절대 먼저 제안하거나 진행하지 않는다.
- 전환 API(CAPI) 서버 연동 금지 (스모크 테스트는 브라우저 픽셀만으로 충분).
- 커스텀 도메인 DNS TXT 인증 강제 금지 (`*.workers.dev`, `*.pages.dev` 1차 테스트 기준).
- 광고 캠페인·광고세트·소재 제작 단계로 넘어가지 않기.
- **예비창업자(무사업자) 안내:** 사업자등록번호 입력은 부가세 면세·세금계산서용 선택 항목이다. 사업자가 없다면 건너뛰고 개인 해외결제 가능 카드(VISA/Master 등)만으로 진행한다.
- **대행사 ID 보안:** 특정 대행사 ID를 임의로 가정하거나 하드코딩하지 않는다. 파트너 권한 부여 시 반드시 사용자가 전달받은 파트너 비즈니스 포트폴리오 ID를 직접 입력받는다.

## 상태 관리 (`.meta-ads-setup-state.json`)
인증 대기(24~48시간)나 카드 준비로 중단되어도 이어서 진행할 수 있도록 루트에 `.meta-ads-setup-state.json`을 유지한다. (`./dist/`에는 절대 넣지 않는다.)

```json
{
  "completed_stages": [],
  "dataset_id": null,
  "needs_partner_access": null,
  "blocked_reason": null
}
```

---

## 시작: 현재 보유 자산 진단 (1문항)
1. 루트에 `.meta-ads-setup-state.json`이 있으면 읽고 미완료 Stage부터 재개할지 묻는다.
2. 처음 실행이라면 아래 1가지만 묻고 이미 끝난 Stage는 건너뛴다.
   - "지금 어떤 상태이신가요? ① 데이터세트(구 픽셀) ID만 빠르게 발급 ② 실제 광고 집행을 위한 광고주 풀 세팅(페북 페이지·광고계정·결제 등) ③ 대행사 파트너 권한 부여까지 전체 진행"
   - (참고: `smoke-test-landing` Phase 3에서 호출된 경우에는 **Stage 1만 단독 실행**하고 ID를 확보하자마자 `smoke-test-landing`으로 복귀한다.)

---

## Stage 1: 데이터세트(구 픽셀) ID 최소 발급 (Fast Track, 3~5분)
> 카드 등록, 사업자등록번호, Facebook 페이지, Instagram 연결 없이 **15~16자리 데이터세트 ID만 먼저 확보**하는 최소 경로다.

### 완료 기준 (Done Criteria)
- [ ] Facebook 계정으로 `https://business.facebook.com/` 로그인 완료
- [ ] 비즈니스 포트폴리오 보유 또는 신규 생성 완료 (이름 + 이메일 인증)
- [ ] 데이터 소스 → **데이터세트(구 픽셀)** 생성 완료
- [ ] **15~16자리 숫자 데이터세트 ID** 복사 확보

### 서킷 브레이커 (막힘 시 즉시 우회)
- Facebook 계정이 없거나, 신규 가입 직후 계정 제한·신분증 인증·2단계 인증 대기, 또는 **2회 이상 연속 막힘**이 발생하면 즉시 중단한다.
- `.meta-ads-setup-state.json`의 `blocked_reason`을 기록한다.
- `smoke-test-landing` 진행 중이었다면 **"광고 세팅은 배포 후에 따로 진행하고, 일단 `TEST_MODE`로 랜딩페이지부터 완성·배포할까요?"**라고 안내해 즉시 Phase 3으로 복귀시킨다.

---

## Stage 2: 광고주 기본 세팅 (실제 광고 집행 사전 준비)
> 랜딩페이지 배포 후 실제 메타 광고를 집행하기 전에 미리 끝내두어야 할 자산 세팅이다.

### 완료 기준 (Done Criteria) — 한 단계씩 순차 진행
- [ ] **2-1. Instagram 프로페셔널 전환:** Instagram 앱에서 계정이 프로페셔널(비즈니스 또는 크리에이터) 계정으로 전환되어 있음. (개인 계정 상태면 포트폴리오/페이지 연결 불가)
- [ ] **2-2. Facebook 페이지 & Instagram 연결:** 비즈니스 포트폴리오 안에서 광고 집행용 Facebook 페이지를 생성(또는 기존 페이지 연결)하고, Instagram 계정을 연결함.
- [ ] **2-3. 광고 계정 생성 & 결제 수단 등록:** 포트폴리오 안에 새 광고 계정을 만들고, 청구 및 결제 메뉴에서 해외결제 가능 카드(VISA/Master 등)를 등록함. (사업자등록번호는 사업자가 있는 경우에만 부가세 면세·세금계산서용으로 입력)
- [ ] **2-4. 데이터세트 ↔ 광고 계정 연결 (필수 누락 주의):** Stage 1에서 만든 데이터세트(구 픽셀)의 **연결된 자산(Connected Assets)**에 위 광고 계정을 추가하고, 본인 계정에 관리 권한(사람 할당)이 켜져 있는지 확인함.

### 서킷 브레이커
- 해외결제 카드 미보유, 계정 제한, 심사 대기가 걸리면 해당 항목을 `blocked_reason`에 저장하고 억지로 진행하지 않는다. 해결 후 `/meta-ads-setup`을 다시 실행해 이어서 진행하도록 안내한다.

---

## Stage 3 (선택): 대행사 / 팀 파트너 권한 부여
> 직접 광고를 집행하지 않고 대행사나 협업 팀에 운영 권한을 넘겨야 할 때만 진행한다.

1. 사용자에게 "광고 대행사나 협업 팀에 파트너 권한을 부여해야 하나요?"를 묻는다. 필요 없으면 Stage 4로 이동한다.
2. 필요하다면 **전달받은 파트너의 비즈니스 포트폴리오 ID**를 입력받는다.
3. 최신 Meta Business Suite 설정 경로(사용자 → 파트너 → 추가 → 파트너에게 자산에 대한 액세스 권한 부여)를 안내하며, 파트너 ID 입력 후 **파트너 계정명이 일치하는지** 사용자에게 확인시킨다.
4. 아래 4개 자산에 대해 권한 할당 및 저장을 순서대로 확인한다.
   - [ ] **Facebook 페이지:** 광고 집행용 페이지 선택 후 전체 권한(모든 항목 관리) 부여
   - [ ] **광고 계정:** 사용할 광고 계정 선택 후 광고 계정 관리 권한 부여
   - [ ] **Instagram 계정:** 연동된 인스타그램 계정 선택 후 권한 부여
   - [ ] **데이터세트(구 픽셀):** 웹사이트 추적용 데이터세트 선택 후 전체 권한 부여
   - [ ] **저장 완료:** `[자산 할당]`(또는 `[변경 내용 저장]`) 클릭 확인

---

## Stage 4 (조건부): `TEST_MODE` 랜딩페이지 재연동 & 실전 검증
> 현재 작업 폴더에 `page-spec.json` 또는 `./dist/index.html`이 있고, 설정된 `pixelId`가 `"TEST_MODE"` 또는 `"YOUR_PIXEL_ID"`이며 Stage 1에서 유효한 `dataset_id`(숫자 15~16자리)를 확보한 경우에만 실행한다.

1. **ID 주입 및 재렌더링:**
   - 루트에 `page-spec.json`이 있고 Node.js가 동작하면 `config.pixelId`만 확보한 `dataset_id`로 업데이트하고 `node .agents/skills/smoke-test-landing/scripts/render-page.mjs`를 재실행한다.
   - `page-spec.json`이 없거나 CLI 불가 환경이면 `./dist/index.html`의 `window.SMOKE_TEST_CONFIG.pixelId`만 교체한다.
2. **사전 점검:** 가능하면 `node .agents/skills/smoke-test-landing/scripts/preflight-check.mjs`를 실행해 에러 0건 및 Pixel ID 경고 해소를 확인한다.
3. **재배포 안내:** `.smoke-test-state.json`의 `deploy_method`에 맞춰 `npx wrangler deploy` 또는 Cloudflare Pages Direct Upload(`./dist` 재업로드)로 라이브 사이트를 갱신한다.
4. **최종 이벤트 검증:** `.agents/skills/smoke-test-landing/references/meta-signal-spec.md`의 **배포 직후 실전 검증 안내**에 따라 메타 이벤트 관리자(Test Events)에서 `PageView` → 50% 스크롤 `ViewContent` → 테스트 폼 제출(`Lead` 또는 `InitiateCheckout`) 3종 발화를 확인하고 종료한다.
