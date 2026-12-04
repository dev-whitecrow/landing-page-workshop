# Cloudflare 무료 배포 가이드 (Path A + Path B)

## Path A: CLI 자동 배포 (`wrangler`, `cli_available: true`일 때)

### 1. `wrangler.jsonc` 생성 (루트 폴더)
프로젝트 이름은 현재 폴더명(영문 소문자·하이픈)으로 맞춘다.

```jsonc
{
  "name": "PROJECT_FOLDER_NAME",
  "compatibility_date": "2026-12-01",
  "assets": {
    "directory": "./dist"
  }
}
```

### 2. 실행 절차

1. `npx wrangler whoami` 확인 (Windows는 `npx.cmd wrangler whoami`).
2. 미로그인 시 `npx wrangler login` 실행 → 사용자에게 브라우저에서 Cloudflare 로그인 및 Allow 클릭 안내.
3. 최초 배포 계정은 `*.workers.dev` 서브도메인 등록 프롬프트가 뜰 수 있으므로, 사용자에게 원하는 영문 닉네임을 입력하거나 Cloudflare 대시보드(Workers & Pages)에서 1회 등록하도록 안내.
4. `npx wrangler deploy` 실행 후 출력된 `https://[이름].[서브도메인].workers.dev` 주소를 전달.

### 3. 서킷 브레이커 조건

* 로그인 타임아웃, 한글 경로 에러, 네트워크 차단, 권한 오류 등 어떤 이유로든 **2회 연속 실패하면 즉시 CLI 시도를 중단**하고 아래 Path B로 전환한다.

---

## Path B: CLI 없는 우회 배포 (Cloudflare Pages Direct Upload)

Node.js가 없거나 CLI가 2회 실패했을 때 사용한다. 비용은 동일하게 무료이며 트래픽 무제한이다.

1. 에이전트가 `./dist` 폴더를 사용자 화면에 직접 열어준다.
* macOS: `open ./dist`
* Windows: `explorer .\dist`


2. 사용자에게 아래 3단계만 안내한다.
* ① `https://dash.cloudflare.com`에 무료 로그인 후 왼쪽 메뉴에서 **Workers & Pages** → **Create** → **Pages** 탭 → **Direct Upload** 클릭.
* ② 프로젝트 이름(영문)을 입력하고 **Create project** 클릭.
* ③ 방금 열린 `dist` 폴더를 브라우저 점선 박스 위로 마우스로 끌어다 놓고 **Deploy site** 클릭.


3. 완료 화면에 뜬 `https://[프로젝트명].pages.dev` 주소를 받아 `.smoke-test-state.json`에 저장한다.

---

## 운영 참고: 공용 서브도메인 광고 검수 기준

* 초기 1차 스모크 테스트는 무료 서브도메인(`*.workers.dev`, `*.pages.dev`)으로 즉시 시작한다.
* 단, 메타 자동 심사에서 공용 도메인 평판 이슈로 광고가 거절되거나 유의미한 전환 신호가 잡히기 시작하면, Cloudflare Registrar에서 연 1만 원대 개인 도메인을 구매해 해당 프로젝트에 연결하는 것을 권장한다.
