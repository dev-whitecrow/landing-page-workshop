# ACTS29 스모크 테스트 랜딩페이지 워크숍 v.1.1.0

비개발자 초기 창업가가 개발, 디자인, 트래킹 설정에 시간을 쓰지 않고 메타 광고 기반 스모크 테스트용 랜딩페이지를 기획부터 배포까지 한 번에 끝내는 AI 에이전트 스킬입니다.

---

## 실습 전 준비사항 (웹에서 2분, 프로그램 설치·카드 등록 불필요)

별도 프로그램을 미리 설치할 필요가 없습니다. Node.js 설치부터 배포까지 AI가 진행하며, 아래 3가지만 브라우저에서 미리 챙겨두면 됩니다.

1. **Cloudflare 무료 가입**
   - [Cloudflare](https://dash.cloudflare.com/)에서 이메일로 무료 계정을 만듭니다. (카드 등록 불필요)
2. **Web3Forms 무료 Access Key 발급**
   - [Web3Forms](https://web3forms.com/)에서 무료 가입 후 새 폼(프로젝트)을 만들어 Access Key를 발급받습니다. (월 250건 무료)
   - 생성 중 웹사이트 주소(Website URL) 입력 칸이 나오면 아직 배포 전이므로 `https://example.com`을 그대로 입력해도 정상 작동합니다. (도메인 제한 옵션은 건드리지 마세요.)
3. **Meta 데이터세트(구 픽셀) ID 확인 (선택)**
   - 메타 이벤트 관리자에서 발급한 15~16자리 숫자 ID를 준비합니다. 아직 없다면 진행 중 3분 만에 ID만 발급받거나, 테스트 모드(`TEST_MODE`)로 랜딩페이지부터 배포한 뒤 `/meta-ads-setup`으로 이어서 세팅할 수 있습니다.

---

## 시작하기

### 방법 1. 비개발자용 (Antigravity 채팅창 복붙)

영문으로 된 빈 폴더(예: `my-smoke-test`)를 Antigravity에서 연 뒤, 새 채팅창에 아래 프롬프트를 그대로 복사해 붙여넣으세요.

```md
안녕? 나는 코딩을 모르는 비전공자야. 지금부터 메타 광고 테스트용 나만의 랜딩페이지를 만들고 배포까지 끝내고 싶어.
아래 순서대로 작업을 진행해줘.

0. 현재 열려있는 폴더 이름이 영문 소문자, 숫자, 하이픈(-)으로만 이루어져 있는지 확인해줘. 한글이나 띄어쓰기가 있으면 작업을 멈추고 "영문으로 된 새 폴더(예: my-smoke-test)를 만들어 열어주세요"라고 안내해줘.
1. 폴더 이름이 적합하다면 Git을 사용하지 말고 OS 기본 도구(macOS는 curl+unzip, Windows는 PowerShell Invoke-WebRequest+Expand-Archive)로 `https://github.com/dev-whitecrow/landing-page-workshop/archive/refs/heads/main.zip` 파일을 내려받아 압축을 푼 뒤, 내부의 `.agents` 폴더를 현재 작업 폴더 루트로 옮기고 임시 다운로드 파일은 삭제해줘.
2. 완료되면 `.agents/skills/smoke-test-landing/SKILL.md` 파일을 꼼꼼히 읽고 Phase 0부터 나를 안내해줘.
```

### 방법 2. CLI 사용자용

Node.js 환경이 이미 구성되어 있다면 스킬을 바로 설치한 뒤 `/smoke-test-landing` 명령어로 시작합니다. (메타 광고주·파트너 사전 세팅만 단독으로 진행하려면 `/meta-ads-setup` 사용)

```bash
npx skills add dev-whitecrow/landing-page-workshop
```

---

## 워크플로우 구성

| 단계 | 주요 내용 |
| --- | --- |
| **Phase 0** | 작업 상태 복구 및 Node.js 환경 확인 (설치 실패 시 CLI 없는 우회 배포 모드 자동 전환) |
| **Phase 1** | 기획 로그 분석, 메타 광고 훅 연계 인터뷰, 전환 목표 확정 |
| **Phase 2** | 업종별 5개 팔레트·4종 CSS 시각 앵커·레고식 섹션 선택 및 `page-spec.json` 결정론적 렌더링 (CLI 불가 시 우회 템플릿 사용) |
| **Phase 3** | Web3Forms 리드 수집, 허니팟·타임트랩 스팸 방어, UTM 자동 캡처 및 Meta 데이터세트 ID(미보유 시 3분 발급 또는 `TEST_MODE`) 배선 |
| **Phase 4** | 배포 전 자동 검증 스크립트 실행 및 모바일 화면 CRO 7단계 자가 감수 |
| **Phase 5** | Cloudflare 무료 배포 (CLI 자동 배포 또는 `dist` 폴더 드래그 앤 드롭 업로드) |
| **Advanced** | (`/meta-ads-setup`) 실제 광고 집행 전 세팅: 인스타 프로페셔널·페북 페이지·광고계정·결제 등록, 대행사 파트너 권한 부여, `TEST_MODE` 재연동 |

---

## 저장소 구조

```text
.agents/skills/
├── smoke-test-landing/
│   ├── SKILL.md                  # Phase 0~5 상태 머신 오케스트레이터 (v2.1)
│   ├── references/               # 카피, 디자인 선택·CRO 가드레일, 메타 이벤트, 배포 지침
│   ├── assets/                   # 컨텍스트 템플릿, page-spec 예제, 고정 트래킹 모듈, 무CLI 우회 템플릿
│   └── scripts/                  # 결정론적 HTML 렌더러(render-page.mjs) 및 배포 전 자동 검사 스크립트
└── meta-ads-setup/
    └── SKILL.md                  # Advanced: Meta 데이터세트·광고주·대행사 파트너 온보딩 코파일럿
```

---

* Developed by [WHITECROW](https://thewhitecrow.co)
* [이메일 문의](mailto:squad.whitecrow@gmail.com)
* [GitHub](https://github.com/dev-whitecrow)

이 자료는 WHITECROW에 의해 만들어진 지적재산으로 무단 도용 및 재배포를 엄격히 금합니다.
(교육 목적 사용 문의는 위 이메일로 연락해 주세요.)
