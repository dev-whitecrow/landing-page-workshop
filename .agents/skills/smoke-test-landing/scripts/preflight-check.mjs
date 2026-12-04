import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve(process.cwd(), "dist");
const htmlPath = path.join(distDir, "index.html");
const scriptPath = path.join(distDir, "tracking-and-form.js");

const errors = [];
const warnings = [];

if (!fs.existsSync(htmlPath)) {
  console.error("FAIL: ./dist/index.html 파일이 없습니다.");
  process.exit(1);
}
if (!fs.existsSync(scriptPath)) {
  errors.push("./dist/tracking-and-form.js 고정 모듈이 누락되었습니다.");
}

const html = fs.readFileSync(htmlPath, "utf-8");

// 1. 모바일 및 한국어 타이포 필수 검사
if (!/name=["']viewport["']/i.test(html)) {
  errors.push("모바일 viewport 메타 태그가 없습니다.");
}
if (!/Pretendard/i.test(html)) {
  warnings.push("Pretendard 웹폰트 선언이 감지되지 않았습니다.");
}
if (!/keep-all/i.test(html)) {
  warnings.push("한글 줄바꿈 보호(word-break: keep-all)가 누락되었습니다.");
}

// 2. 폼 및 법적/스팸 방어 요소 검사
if (!/id=["']smoke-test-form["']/.test(html)) {
  errors.push('id="smoke-test-form" 폼 요소가 없습니다.');
}
if (!/name=["']botcheck["']/.test(html)) {
  errors.push('스팸 방지용 허니팟 필드(name="botcheck")가 누락되었습니다.');
}
if (!/name=["']privacy_consent["']/.test(html)) {
  errors.push('한국형 개인정보 동의 체크박스(name="privacy_consent")가 누락되었습니다.');
}
if (!/id=["']post-submit-box["']/.test(html)) {
  warnings.push('제출 완료 후 골든타임 영역(id="post-submit-box")이 없습니다.');
}

// 3. 플레이스홀더 및 설정 값 검사
if (/YOUR_WEB3FORMS_KEY/.test(html)) {
  errors.push("Web3Forms Access Key가 아직 기본 플레이스홀더 상태입니다.");
}
if (/YOUR_PIXEL_ID|TEST_MODE/.test(html)) {
  warnings.push("Meta Pixel ID가 아직 입력되지 않았습니다. 광고 집행 전 반드시 교체하세요.");
}
if (/\[여기에|\[작성/.test(html)) {
  errors.push("HTML 내부에 미작성 카피 플레이스홀더([여기에...])가 남아 있습니다.");
}
const mustacheMatches = html.match(/\{\{[^}\n]+\}\}/g);
if (mustacheMatches && mustacheMatches.length > 0) {
  const uniqueTokens = [...new Set(mustacheMatches)];
  errors.push(`HTML 내부에 치환되지 않은 템플릿 플레이스홀더가 남아 있습니다: ${uniqueTokens.join(", ")}`);
}
if (!/tracking-and-form\.js/.test(html)) {
  errors.push("index.html에 tracking-and-form.js 스크립트가 연결되지 않았습니다.");
}

// 4. 결과 출력
console.log("=== Smoke Test Preflight Report ===");
console.log(`Errors: ${errors.length}, Warnings: ${warnings.length}`);
errors.forEach((e) => console.error(`  [ERROR] ${e}`));
warnings.forEach((w) => console.warn(`  [WARN]  ${w}`));

if (errors.length > 0) {
  process.exit(1);
}
console.log("PASS: 배포 전 필수 점검을 통과했습니다.");
