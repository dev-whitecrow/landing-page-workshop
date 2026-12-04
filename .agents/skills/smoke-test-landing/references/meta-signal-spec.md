# 메타 알고리즘 해킹용 이벤트 배선 명세

## 1. 소액 예산 3단계 표준 이벤트 구조
모든 이벤트 로직은 `assets/tracking-and-form.js` 고정 모듈이 처리한다. AI는 직접 `fbq` 스크립트를 새로 짜지 않는다.

1. **PageView:** 페이지 로드 즉시 1회 발화. (광고 클릭 대비 실제 랜딩 도달률 진단)
2. **ViewContent:** 사용자가 페이지 50% 이상 스크롤하거나 `#value-prop` 섹션에 도달했을 때 세션당 1회 발화. (소액 예산 구간의 메시지 관심도 측정 및 초기 학습 보조)
3. **목표 전환 이벤트 (`Lead` 또는 `InitiateCheckout`):**
   - 반드시 Web3Forms API로부터 `200 OK` 및 `data.success === true` 응답을 받은 콜백 내부에서만 1회 발화한다.
   - 단순 버튼 클릭만으로 발화시키지 않으며, 중복 제출 방지 락을 건다.

## 2. UTM 및 광고 식별자 자동 캡처
- `tracking-and-form.js`는 URL의 `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid` 값을 자동 추출해 Web3Forms 제출 데이터에 숨김 필드로 함께 전송한다.
- 창업자는 메일함에서 어떤 광고 소재(`utm_content`)에서 온 리드인지 즉시 구분할 수 있다.

## 3. 로컬 테스트 오염 방지 규칙
- `localhost`, `127.0.0.1`, `file://` 환경에서는 실제 Meta 서버로 픽셀 이벤트를 보내지 않는다.
- 대신 콘솔에 `[SmokeTest QA]` 로그를 남기고 `window.__SMOKE_TEST_EVENTS__` 배열에 기록해 QA 검증에 사용한다.

## 4. 배포 직후 실전 검증 안내 (Phase 5 종료 시 사용자에게 제공)
1. 메타 이벤트 관리자(Events Manager) → 데이터 소스 → 테스트 이벤트(Test Events) 탭으로 이동한다.
2. 배포된 라이브 URL을 입력하고 웹사이트 열기를 누른다.
3. 페이지 진입(`PageView`), 중간 스크롤(`ViewContent`), 본인 이메일로 실제 신청(`Lead` 또는 `InitiateCheckout`) 시 3개 이벤트가 순서대로 들어오는지 확인한다.
4. 본인 메일함에 Web3Forms 리드 메일이 정상 도착했는지 확인한다.
