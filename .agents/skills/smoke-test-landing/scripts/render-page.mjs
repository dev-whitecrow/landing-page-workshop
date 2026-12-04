import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const skillRoot = path.resolve(__dirname, "..");
const cwd = process.cwd();

const specPath = path.resolve(cwd, process.argv[2] || "page-spec.json");
const distDir = path.resolve(cwd, "dist");

const PALETTES = {
  "trust-blue": {
    bg: "#FFFFFF",
    surface: "#F7F8FA",
    card: "#FFFFFF",
    border: "#E5E8EB",
    ink: "#191F28",
    muted: "#4E5968",
    subtle: "#8B95A1",
    brand: "#2563EB",
    brandHover: "#1D4ED8",
    brandSoft: "#EFF6FF",
    brandText: "#1D4ED8",
    brandShadow: "rgba(37, 99, 235, 0.38)",
    inverseBg: "#191F28",
    inverseInk: "#FFFFFF",
    inverseMuted: "#CBD5E1",
    inverseBadgeBg: "rgba(96, 165, 250, 0.2)",
    inverseAccent: "#60A5FA"
  },
  "warm-editorial": {
    bg: "#FAF8F5",
    surface: "#F2EFE9",
    card: "#FFFFFF",
    border: "#E5E0D8",
    ink: "#1C1917",
    muted: "#57534E",
    subtle: "#78716C",
    brand: "#1C1917",
    brandHover: "#292524",
    brandSoft: "#EAE4DC",
    brandText: "#1C1917",
    brandShadow: "rgba(28, 25, 23, 0.28)",
    inverseBg: "#1C1917",
    inverseInk: "#FAF8F5",
    inverseMuted: "#D6D3D1",
    inverseBadgeBg: "rgba(245, 158, 11, 0.2)",
    inverseAccent: "#FBBF24"
  },
  "emerald-clean": {
    bg: "#FFFFFF",
    surface: "#F4F9F6",
    card: "#FFFFFF",
    border: "#DFECE5",
    ink: "#13221B",
    muted: "#42594E",
    subtle: "#6F857A",
    brand: "#059669",
    brandHover: "#047857",
    brandSoft: "#ECFDF5",
    brandText: "#047857",
    brandShadow: "rgba(5, 150, 105, 0.35)",
    inverseBg: "#102A20",
    inverseInk: "#FFFFFF",
    inverseMuted: "#CBE3D8",
    inverseBadgeBg: "rgba(52, 211, 153, 0.2)",
    inverseAccent: "#34D399"
  },
  "slate-b2b": {
    bg: "#FFFFFF",
    surface: "#F8FAFC",
    card: "#FFFFFF",
    border: "#E2E8F0",
    ink: "#0F172A",
    muted: "#475569",
    subtle: "#64748B",
    brand: "#0F172A",
    brandHover: "#1E293B",
    brandSoft: "#F1F5F9",
    brandText: "#0F172A",
    brandShadow: "rgba(15, 23, 42, 0.28)",
    inverseBg: "#0F172A",
    inverseInk: "#FFFFFF",
    inverseMuted: "#CBD5E1",
    inverseBadgeBg: "rgba(56, 189, 248, 0.2)",
    inverseAccent: "#38BDF8"
  },
  "bold-orange": {
    bg: "#151719",
    surface: "#1E2124",
    card: "#24282C",
    border: "#32373D",
    ink: "#FFFFFF",
    muted: "#CBD5E1",
    subtle: "#94A3B8",
    brand: "#F97316",
    brandHover: "#EA580C",
    brandSoft: "rgba(249, 115, 22, 0.16)",
    brandText: "#FB923C",
    brandShadow: "rgba(249, 115, 22, 0.35)",
    inverseBg: "#0D0F10",
    inverseInk: "#FFFFFF",
    inverseMuted: "#CBD5E1",
    inverseBadgeBg: "rgba(249, 115, 22, 0.2)",
    inverseAccent: "#FB923C"
  }
};

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function lines(value) {
  return esc(value).replace(/\n/g, "<br />");
}

function safeUrl(value) {
  const str = String(value ?? "").trim();
  if (!str) return "";
  if (/^(https?:\/\/|\/|\.\/|#)/i.test(str)) return esc(str);
  return "";
}

function renderHeadline(headline, highlightText) {
  const raw = String(headline ?? "");
  const hl = String(highlightText ?? "").trim();
  if (!hl || !raw.includes(hl)) return lines(raw);
  const parts = raw.split(hl);
  return parts.map((p) => lines(p)).join(`<span style="color:var(--brand)">${esc(hl)}</span>`);
}

function validateSpec(spec) {
  const errors = [];
  if (!spec || typeof spec !== "object") errors.push("JSON 루트가 객체가 아닙니다.");
  if (!spec.meta?.title) errors.push("meta.title이 필요합니다.");
  if (!spec.hero?.headline || !spec.hero?.ctaLabel) errors.push("hero.headline과 hero.ctaLabel이 필요합니다.");
  if (!spec.problem?.title || !Array.isArray(spec.problem?.items) || spec.problem.items.length === 0) {
    errors.push("problem.title과 problem.items(1개 이상)가 필요합니다.");
  }
  if (!spec.solution?.title || !Array.isArray(spec.solution?.items) || spec.solution.items.length === 0) {
    errors.push("solution.title과 solution.items(1개 이상)가 필요합니다.");
  }
  if (!spec.offer?.title) errors.push("offer.title이 필요합니다.");
  if (!spec.form?.ctaLabel) errors.push("form.ctaLabel이 필요합니다.");
  if (!spec.postSubmit?.title) errors.push("postSubmit.title이 필요합니다.");
  if (errors.length > 0) {
    console.error("page-spec.json 검증 실패:");
    errors.forEach((e) => console.error(" - " + e));
    process.exit(1);
  }
}

function renderVisualAnchor(visual) {
  if (!visual || visual.type === "none") return "";

  if (visual.type === "image" && visual.src) {
    return `
      <div class="rounded-3xl overflow-hidden border shadow-[0_20px_50px_-20px_rgba(15,23,42,0.16)]" style="border-color:var(--border);background:var(--surface)">
        <img src="${safeUrl(visual.src)}" alt="${esc(visual.alt || "서비스 대표 이미지")}" class="w-full h-auto object-cover" />
      </div>`;
  }

  if (visual.type === "chat-thread") {
    const msgs = Array.isArray(visual.messages) ? visual.messages.slice(0, 4) : [];
    const bubbles = msgs
      .map((m) => {
        const isService = m.sender === "service";
        return isService
          ? `<div class="flex justify-start">
              <div class="max-w-[85%] rounded-2xl rounded-tl-sm px-4 py-3 text-[13px] leading-[1.55] border" style="background:var(--brand-soft);border-color:var(--border);color:var(--ink)">${lines(m.text)}</div>
            </div>`
          : `<div class="flex justify-end">
              <div class="max-w-[85%] rounded-2xl rounded-tr-sm px-4 py-3 text-[13px] leading-[1.55]" style="background:var(--inverse-bg);color:var(--inverse-ink)">${lines(m.text)}</div>
            </div>`;
      })
      .join("");

    return `
      <div class="rounded-3xl border p-4 sm:p-5 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.14)]" style="background:var(--surface);border-color:var(--border)">
        <div class="flex items-center justify-between mb-3.5 px-1">
          <span class="text-[11px] font-semibold" style="color:var(--subtle)">${esc(visual.caption || "서비스 경험 예시")}</span>
          <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full" style="background:var(--brand-soft);color:var(--brand-text)">${esc(visual.roomTitle || "실시간 안내")}</span>
        </div>
        <div class="rounded-2xl border p-4 space-y-3" style="background:var(--card);border-color:var(--border)">
          ${bubbles}
          ${visual.footerNote ? `<div class="pt-2 border-t text-xs font-semibold flex items-center justify-between" style="border-color:var(--border);color:var(--brand-text)"><span>${esc(visual.footerNote)}</span><a href="#apply" class="underline">먼저 받아보기</a></div>` : ""}
        </div>
      </div>`;
  }

  if (visual.type === "before-after") {
    const beforeItems = (visual.beforeItems || []).slice(0, 3);
    const afterItems = (visual.afterItems || []).slice(0, 3);
    return `
      <div class="rounded-3xl border p-4 sm:p-5 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.14)] space-y-3.5" style="background:var(--surface);border-color:var(--border)">
        <div class="flex items-center justify-between px-1">
          <span class="text-[11px] font-semibold" style="color:var(--subtle)">${esc(visual.caption || "도입 전후 비교")}</span>
          <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full" style="background:var(--brand-soft);color:var(--brand-text)">핵심 변화</span>
        </div>
        <div class="grid sm:grid-cols-2 gap-3">
          <div class="rounded-2xl border p-4 space-y-2.5" style="background:var(--card);border-color:var(--border)">
            <p class="text-xs font-bold" style="color:var(--subtle)">${esc(visual.beforeTitle || "기존 방식")}</p>
            <ul class="space-y-2 text-[13px] leading-[1.5]" style="color:var(--muted)">
              ${beforeItems.map((t) => `<li class="flex items-start gap-2"><span class="shrink-0 opacity-60">✕</span><span>${esc(t)}</span></li>`).join("")}
            </ul>
          </div>
          <div class="rounded-2xl border-2 p-4 space-y-2.5" style="background:var(--card);border-color:var(--brand)">
            <p class="text-xs font-bold" style="color:var(--brand-text)">${esc(visual.afterTitle || "도입 후")}</p>
            <ul class="space-y-2 text-[13px] font-medium leading-[1.5]" style="color:var(--ink)">
              ${afterItems.map((t) => `<li class="flex items-start gap-2"><span class="shrink-0 font-bold" style="color:var(--brand)">✓</span><span>${esc(t)}</span></li>`).join("")}
            </ul>
          </div>
        </div>
      </div>`;
  }

  if (visual.type === "mini-report") {
    const bars = (visual.bars || []).slice(0, 3);
    return `
      <div class="rounded-3xl border p-4 sm:p-5 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.14)]" style="background:var(--surface);border-color:var(--border)">
        <div class="flex items-center justify-between mb-3.5 px-1">
          <span class="text-[11px] font-semibold" style="color:var(--subtle)">${esc(visual.caption || "분석 리포트 예시")}</span>
          <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full" style="background:var(--brand-soft);color:var(--brand-text)">${esc(visual.badge || "자동 진단")}</span>
        </div>
        <div class="rounded-2xl border p-5 space-y-4" style="background:var(--card);border-color:var(--border)">
          <div class="flex items-end justify-between gap-3 border-b pb-4" style="border-color:var(--border)">
            <div>
              <p class="text-xs font-medium" style="color:var(--subtle)">${esc(visual.title || "핵심 진단 지표")}</p>
              <p class="text-3xl font-extrabold tracking-tight mt-1" style="color:var(--ink)">${esc(visual.headlineMetric || "92점")}</p>
            </div>
            <span class="text-xs font-bold px-2.5 py-1 rounded-lg" style="background:var(--brand-soft);color:var(--brand-text)">${esc(visual.headlineLabel || "개선 가능")}</span>
          </div>
          <div class="space-y-3">
            ${bars
              .map((b) => {
                const pct = Math.max(10, Math.min(100, Number(b.percent) || 70));
                return `
                  <div class="space-y-1">
                    <div class="flex justify-between text-xs font-semibold">
                      <span style="color:var(--muted)">${esc(b.label)}</span>
                      <span style="color:var(--ink)">${esc(b.valueText)}</span>
                    </div>
                    <div class="w-full h-2 rounded-full overflow-hidden" style="background:var(--surface)">
                      <div class="h-full rounded-full" style="width:${pct}%;background:var(--brand)"></div>
                    </div>
                  </div>`;
              })
              .join("")}
          </div>
          ${visual.summaryNote ? `<p class="text-xs leading-[1.55] pt-1" style="color:var(--muted)">${esc(visual.summaryNote)}</p>` : ""}
        </div>
      </div>`;
  }

  // 기본값: app-card
  const metrics = (visual.metrics || []).slice(0, 3);
  const lockedLines = (visual.lockedLines || []).slice(0, 2);
  return `
    <div class="rounded-3xl border p-4 sm:p-5 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.14)]" style="background:var(--surface);border-color:var(--border)">
      <div class="flex items-center justify-between mb-3.5 px-1">
        <span class="text-[11px] font-semibold" style="color:var(--subtle)">${esc(visual.caption || "서비스 화면 예시")}</span>
        ${visual.verifiedBadge ? `<span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full" style="background:var(--brand-soft);color:var(--brand-text)">${esc(visual.verifiedBadge)}</span>` : ""}
      </div>
      <div class="rounded-2xl border p-4 sm:p-5 space-y-4" style="background:var(--card);border-color:var(--border)">
        <div class="flex items-start justify-between gap-3">
          <div>
            ${visual.category ? `<p class="text-xs font-medium" style="color:var(--subtle)">${esc(visual.category)}</p>` : ""}
            <h2 class="text-base sm:text-lg font-bold mt-0.5" style="color:var(--ink)">${esc(visual.title || "핵심 정보 미리보기")}</h2>
          </div>
          ${visual.rating ? `<span class="inline-flex items-center px-2.5 py-1 rounded-xl text-xs font-bold shrink-0" style="background:var(--inverse-bg);color:var(--inverse-ink)">${esc(visual.rating)}</span>` : ""}
        </div>
        ${
          metrics.length > 0
            ? `<div class="grid grid-cols-3 gap-2 pt-1">
                ${metrics
                  .map(
                    (m) => `
                  <div class="rounded-xl p-2.5 text-center" style="background:var(--surface)">
                    <p class="text-[11px]" style="color:var(--subtle)">${esc(m.label)}</p>
                    <p class="text-xs font-bold mt-0.5" style="color:var(--ink)">${esc(m.value)}</p>
                  </div>`
                  )
                  .join("")}
              </div>`
            : ""
        }
        ${
          visual.highlightQuote
            ? `<div class="rounded-xl border p-3.5 text-[13px] leading-[1.55]" style="background:var(--brand-soft);border-color:var(--border);color:var(--ink)">“${esc(visual.highlightQuote)}”</div>`
            : ""
        }
        ${
          lockedLines.length > 0
            ? `<div class="relative rounded-xl border p-3.5 overflow-hidden" style="background:var(--surface);border-color:var(--border)">
                <div class="select-none blur-[4px] opacity-60 text-[13px] space-y-1.5" style="color:var(--muted)" aria-hidden="true">
                  ${lockedLines.map((l) => `<p>${esc(l)}</p>`).join("")}
                </div>
                <div class="absolute inset-0 flex items-center justify-center backdrop-blur-[1px]">
                  <a href="#apply" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm transition hover:opacity-90" style="background:var(--inverse-bg);color:var(--inverse-ink)">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>
                    ${esc(visual.lockedCta || "사전 신청하고 전체 보기")}
                  </a>
                </div>
              </div>`
            : ""
        }
      </div>
    </div>`;
}

function renderProblemSection(problem) {
  const items = (problem.items || []).slice(0, 3);
  const useStatSplit = problem.layout === "stat-split" && problem.stat?.value;

  const body = useStatSplit
    ? `<div class="grid md:grid-cols-12 gap-5 items-stretch">
        <div class="md:col-span-5 rounded-3xl p-7 sm:p-8 flex flex-col justify-between" style="background:var(--inverse-bg);color:var(--inverse-ink)">
          <div class="space-y-2">
            ${problem.stat.source ? `<span class="inline-block text-xs font-semibold" style="color:var(--inverse-accent)">${esc(problem.stat.source)}</span>` : ""}
            <p class="text-5xl sm:text-6xl font-extrabold tracking-tight">${esc(problem.stat.value)}</p>
          </div>
          <p class="text-base leading-[1.6] mt-6" style="color:var(--inverse-muted)">${lines(problem.stat.description)}</p>
        </div>
        <div class="md:col-span-7 grid gap-5">
          ${items
            .map(
              (item, idx) => `
            <div class="rounded-3xl border p-6 sm:p-7 flex items-start gap-4" style="background:var(--card);border-color:var(--border)">
              <div class="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 font-extrabold text-sm" style="background:var(--surface);color:var(--brand-text)">0${idx + 1}</div>
              <div>
                <h3 class="text-base sm:text-lg font-bold" style="color:var(--ink)">${esc(item.title)}</h3>
                <p class="text-sm sm:text-base mt-1.5 leading-[1.6]" style="color:var(--muted)">${lines(item.description)}</p>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>`
    : `<div class="grid md:grid-cols-3 gap-5">
        ${items
          .map(
            (item, idx) => `
          <div class="rounded-3xl border p-6 sm:p-7 space-y-3" style="background:var(--card);border-color:var(--border)">
            <span class="inline-flex items-center justify-center w-9 h-9 rounded-xl font-extrabold text-sm" style="background:var(--brand-soft);color:var(--brand-text)">0${idx + 1}</span>
            <h3 class="text-base sm:text-lg font-bold" style="color:var(--ink)">${esc(item.title)}</h3>
            <p class="text-sm sm:text-[15px] leading-[1.6]" style="color:var(--muted)">${lines(item.description)}</p>
          </div>`
          )
          .join("")}
      </div>`;

  return `
    <section class="py-16 md:py-24" style="background:var(--surface)">
      <div class="max-w-5xl mx-auto px-5 space-y-10">
        <div class="max-w-2xl space-y-3">
          ${problem.eyebrow ? `<p class="text-xs font-bold tracking-tight" style="color:var(--brand-text)">${esc(problem.eyebrow)}</p>` : ""}
          <h2 class="text-2xl sm:text-3xl font-extrabold leading-[1.32] tracking-[-0.025em]" style="color:var(--ink)">${lines(problem.title)}</h2>
        </div>
        ${body}
      </div>
    </section>`;
}

function renderSolutionSection(solution) {
  const items = (solution.items || []).slice(0, 3);
  const useTimeline = solution.layout === "timeline-steps";

  const body = useTimeline
    ? `<div class="max-w-3xl space-y-4">
        ${items
          .map(
            (item, idx) => `
          <div class="rounded-3xl border p-6 sm:p-7 flex items-start gap-5" style="background:var(--surface);border-color:var(--border)">
            <span class="inline-flex items-center justify-center w-10 h-10 rounded-2xl border font-extrabold text-sm shrink-0" style="background:var(--card);border-color:var(--border);color:var(--brand-text)">STEP ${idx + 1}</span>
            <div class="space-y-1.5">
              <h3 class="text-lg font-bold" style="color:var(--ink)">${esc(item.title)}</h3>
              <p class="text-[15px] leading-[1.6]" style="color:var(--muted)">${lines(item.description)}</p>
            </div>
          </div>`
          )
          .join("")}
      </div>`
    : `<div class="grid md:grid-cols-3 gap-5">
        ${items
          .map(
            (item, idx) => `
          <div class="rounded-3xl border p-6 sm:p-7 space-y-4" style="background:var(--surface);border-color:var(--border)">
            <span class="inline-flex items-center justify-center w-9 h-9 rounded-xl border font-extrabold text-sm" style="background:var(--card);border-color:var(--border);color:var(--brand-text)">0${idx + 1}</span>
            <div class="space-y-2">
              <h3 class="text-lg font-bold" style="color:var(--ink)">${esc(item.title)}</h3>
              <p class="text-[15px] leading-[1.6]" style="color:var(--muted)">${lines(item.description)}</p>
            </div>
          </div>`
          )
          .join("")}
      </div>`;

  return `
    <section id="value-prop" class="py-16 md:py-24" style="background:var(--bg)">
      <div class="max-w-5xl mx-auto px-5 space-y-10">
        <div class="max-w-2xl space-y-3">
          ${solution.eyebrow ? `<p class="text-xs font-bold tracking-tight" style="color:var(--brand-text)">${esc(solution.eyebrow)}</p>` : ""}
          <h2 class="text-2xl sm:text-3xl font-extrabold leading-[1.32] tracking-[-0.025em]" style="color:var(--ink)">${lines(solution.title)}</h2>
          ${solution.subtitle ? `<p class="text-base leading-[1.65]" style="color:var(--muted)">${lines(solution.subtitle)}</p>` : ""}
        </div>
        ${body}
      </div>
    </section>`;
}

function renderFaqSection(faqList) {
  const items = Array.isArray(faqList) ? faqList.slice(0, 4) : [];
  if (items.length === 0) return "";
  return `
    <section class="py-16 md:py-20" style="background:var(--bg)">
      <div class="max-w-3xl mx-auto px-5 space-y-6">
        <h2 class="text-xl sm:text-2xl font-extrabold tracking-[-0.02em]" style="color:var(--ink)">자주 묻는 질문</h2>
        <div class="divide-y border-y" style="border-color:var(--border)">
          ${items
            .map(
              (item, idx) => `
            <details class="py-5 group" ${idx === 0 ? "open" : ""}>
              <summary class="flex items-center justify-between gap-4 font-bold text-base cursor-pointer list-none" style="color:var(--ink)">
                <span>Q${idx + 1}. ${esc(item.q)}</span>
                <svg class="faq-chevron w-5 h-5 transition-transform shrink-0" style="color:var(--subtle)" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </summary>
              <p class="text-[15px] mt-3 leading-[1.65]" style="color:var(--muted)">${lines(item.a)}</p>
            </details>`
            )
            .join("")}
        </div>
      </div>
    </section>`;
}

function buildHtml(spec) {
  const p = PALETTES[spec.palette] || PALETTES["trust-blue"];
  const hasVisual = spec.hero.visual && spec.hero.visual.type !== "none";
  const inputType = spec.form.inputType === "tel" ? "tel" : "email";
  const inputMode = inputType === "tel" ? "tel" : "email";
  const autoComplete = inputType === "tel" ? "tel" : "email";
  const postLink = safeUrl(spec.postSubmit?.ctaUrl);
  const postCta = String(spec.postSubmit?.ctaLabel || "").trim();

  const configObj = {
    web3formsKey: String(spec.config?.web3formsKey || "YOUR_WEB3FORMS_KEY"),
    pixelId: String(spec.config?.pixelId || "YOUR_PIXEL_ID"),
    targetEvent: spec.config?.targetEvent === "InitiateCheckout" ? "InitiateCheckout" : "Lead"
  };

  return `<!doctype html>
<html lang="ko" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(spec.meta.title)}</title>
  ${spec.meta.description ? `<meta name="description" content="${esc(spec.meta.description)}" />` : ""}
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    :root {
      --bg: ${p.bg};
      --surface: ${p.surface};
      --card: ${p.card};
      --border: ${p.border};
      --ink: ${p.ink};
      --muted: ${p.muted};
      --subtle: ${p.subtle};
      --brand: ${p.brand};
      --brand-hover: ${p.brandHover};
      --brand-soft: ${p.brandSoft};
      --brand-text: ${p.brandText};
      --brand-shadow: ${p.brandShadow};
      --inverse-bg: ${p.inverseBg};
      --inverse-ink: ${p.inverseInk};
      --inverse-muted: ${p.inverseMuted};
      --inverse-badge-bg: ${p.inverseBadgeBg};
      --inverse-accent: ${p.inverseAccent};
    }
    body {
      font-family: "Pretendard", -apple-system, BlinkMacSystemFont, sans-serif;
      word-break: keep-all;
      overflow-wrap: break-word;
      background-color: var(--bg);
      color: var(--ink);
    }
    .btn-primary {
      background-color: var(--brand);
      color: #FFFFFF;
      box-shadow: 0 8px 20px -6px var(--brand-shadow);
    }
    .btn-primary:hover {
      background-color: var(--brand-hover);
    }
    .input-field {
      background-color: var(--surface);
      border-color: var(--border);
      color: var(--ink);
    }
    .input-field:focus {
      outline: none;
      border-color: var(--brand);
      background-color: var(--card);
    }
    details summary::-webkit-details-marker { display: none; }
    details[open] .faq-chevron { transform: rotate(180deg); }
  </style>
</head>
<body class="antialiased pb-20 md:pb-0">

  <!-- 1. 히어로 -->
  <header class="relative overflow-hidden border-b" style="background:var(--bg);border-color:var(--border)">
    <div class="${hasVisual ? "max-w-5xl" : "max-w-3xl"} mx-auto px-5 pt-10 pb-14 md:py-20">
      <div class="${hasVisual ? "grid md:grid-cols-12 gap-10 md:gap-12 items-center" : "space-y-6"}">
        <div class="${hasVisual ? "md:col-span-6 " : ""}space-y-6">
          ${
            spec.hero.badge
              ? `<div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold tracking-tight" style="background:var(--brand-soft);color:var(--brand-text)">
                  <span class="w-1.5 h-1.5 rounded-full" style="background:var(--brand)"></span>
                  ${esc(spec.hero.badge)}
                </div>`
              : ""
          }
          <h1 class="text-[30px] sm:text-[38px] md:text-[42px] font-extrabold leading-[1.22] tracking-[-0.03em]" style="color:var(--ink)">
            ${renderHeadline(spec.hero.headline, spec.hero.highlightText)}
          </h1>
          ${spec.hero.subcopy ? `<p class="text-[16px] sm:text-[17px] leading-[1.65]" style="color:var(--muted)">${lines(spec.hero.subcopy)}</p>` : ""}
          <div class="pt-1 space-y-2.5">
            <a href="#apply" class="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto sm:inline-flex px-7 min-h-[54px] rounded-2xl font-bold text-base transition">
              <span>${esc(spec.hero.ctaLabel)}</span>
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </a>
            ${spec.hero.ctaNote ? `<p class="text-xs pl-1" style="color:var(--subtle)">${esc(spec.hero.ctaNote)}</p>` : ""}
          </div>
        </div>
        ${hasVisual ? `<div class="md:col-span-6">${renderVisualAnchor(spec.hero.visual)}</div>` : ""}
      </div>
    </div>
  </header>

  <!-- 2. 문제 공감 -->
  ${renderProblemSection(spec.problem)}

  <!-- 3. 해결 방식 및 핵심 가치 -->
  ${renderSolutionSection(spec.solution)}

  <!-- 4. 오퍼 + 단일 입력 폼 -->
  <section id="apply" class="py-16 md:py-24 border-t" style="background:var(--surface);border-color:var(--border)">
    <div class="max-w-3xl mx-auto px-5">
      <div class="rounded-[28px] border shadow-[0_20px_50px_-24px_rgba(15,23,42,0.16)] overflow-hidden" style="background:var(--card);border-color:var(--border)">
        <div class="px-6 py-8 sm:px-10 sm:py-9 space-y-3" style="background:var(--inverse-bg);color:var(--inverse-ink)">
          ${spec.offer.badge ? `<span class="inline-block text-xs font-bold px-3 py-1 rounded-full" style="background:var(--inverse-badge-bg);color:var(--inverse-accent)">${esc(spec.offer.badge)}</span>` : ""}
          <h2 class="text-2xl sm:text-[28px] font-extrabold leading-[1.3] tracking-[-0.025em]">${lines(spec.offer.title)}</h2>
          ${spec.offer.description ? `<p class="text-sm sm:text-base leading-[1.6]" style="color:var(--inverse-muted)">${lines(spec.offer.description)}</p>` : ""}
        </div>

        <div class="px-6 py-8 sm:px-10 sm:py-9">
          ${spec.form.headline ? `<p class="text-base font-bold mb-5" style="color:var(--ink)">${lines(spec.form.headline)}</p>` : ""}
          <form id="smoke-test-form" class="space-y-4">
            <input type="checkbox" name="botcheck" class="hidden" style="display:none;" tabindex="-1" autocomplete="off" />
            <input
              type="${inputType}"
              inputmode="${inputMode}"
              autocomplete="${autoComplete}"
              name="contact"
              required
              placeholder="${esc(spec.form.placeholder || "이메일 또는 연락처를 입력해 주세요")}"
              class="input-field w-full min-h-[52px] px-4 rounded-xl border text-base transition"
            />
            <label class="flex items-start gap-2.5 text-xs cursor-pointer leading-[1.55]" style="color:var(--muted)">
              <input type="checkbox" name="privacy_consent" required class="mt-0.5 w-4 h-4 rounded shrink-0" style="accent-color:var(--brand)" />
              <span>${esc(spec.form.privacyLabel || "사전 안내 발송을 위한 개인정보 수집 및 이용에 동의합니다. (목적 달성 후 즉시 파기)")}</span>
            </label>
            <p id="form-error-msg" class="hidden text-xs text-red-500 font-semibold"></p>
            <button type="submit" class="btn-primary w-full min-h-[54px] rounded-xl font-bold text-base transition">
              ${esc(spec.form.ctaLabel)}
            </button>
          </form>

          <div id="post-submit-box" class="hidden rounded-2xl border p-6 space-y-3" style="background:var(--brand-soft);border-color:var(--border)">
            <div class="inline-flex items-center gap-2 font-bold text-sm" style="color:var(--brand-text)">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              ${esc(spec.postSubmit.badge || "신청 완료")}
            </div>
            <p class="text-lg font-extrabold" style="color:var(--ink)">${esc(spec.postSubmit.title)}</p>
            <p class="text-sm sm:text-base leading-[1.6]" style="color:var(--muted)">${lines(spec.postSubmit.description)}</p>
            ${
              postLink && postCta
                ? `<div class="pt-1"><a href="${postLink}" target="_blank" rel="noopener" class="inline-flex items-center justify-center w-full min-h-[48px] rounded-xl border font-bold text-sm transition hover:opacity-90" style="background:var(--card);border-color:var(--ink);color:var(--ink)">${esc(postCta)}</a></div>`
                : ""
            }
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 5. FAQ -->
  ${renderFaqSection(spec.faq)}

  <!-- 모바일 하단 고정 CTA 바 -->
  <div id="mobile-sticky-cta" class="fixed bottom-0 inset-x-0 z-40 md:hidden border-t px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] transition-transform duration-200" style="background:var(--bg);border-color:var(--border)">
    <a href="#apply" class="btn-primary flex items-center justify-center w-full min-h-[48px] rounded-xl font-bold text-[15px]">
      ${esc(spec.hero.ctaLabel)}
    </a>
  </div>

  <script>
    window.SMOKE_TEST_CONFIG = ${JSON.stringify(configObj, null, 2)};

    document.addEventListener("DOMContentLoaded", function () {
      const stickyBar = document.getElementById("mobile-sticky-cta");
      const applySection = document.getElementById("apply");
      if (!stickyBar || !applySection || !("IntersectionObserver" in window)) return;
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            stickyBar.style.transform = entry.isIntersecting ? "translateY(110%)" : "translateY(0)";
          });
        },
        { threshold: 0.15 }
      );
      observer.observe(applySection);
    });
  </script>
  <script src="./tracking-and-form.js"></script>
</body>
</html>
`;
}

// 실행
if (!fs.existsSync(specPath)) {
  console.error(`FAIL: ${specPath} 파일이 없습니다.`);
  process.exit(1);
}

let spec;
try {
  spec = JSON.parse(fs.readFileSync(specPath, "utf-8"));
} catch (err) {
  console.error("FAIL: page-spec.json 파싱 실패:", err.message);
  process.exit(1);
}

validateSpec(spec);
fs.mkdirSync(distDir, { recursive: true });

const html = buildHtml(spec);
fs.writeFileSync(path.join(distDir, "index.html"), html, "utf-8");

const srcTracker = path.join(skillRoot, "assets", "tracking-and-form.js");
const dstTracker = path.join(distDir, "tracking-and-form.js");
if (!fs.existsSync(srcTracker)) {
  console.error(`FAIL: ${srcTracker} 파일이 없습니다.`);
  process.exit(1);
}
fs.copyFileSync(srcTracker, dstTracker);

console.log(`SUCCESS: ./dist/index.html 및 ./dist/tracking-and-form.js 생성 완료 (palette: ${spec.palette || "trust-blue"}, visual: ${spec.hero.visual?.type || "none"})`);
