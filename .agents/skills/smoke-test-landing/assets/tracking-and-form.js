(function () {
  "use strict";

  const cfg = window.SMOKE_TEST_CONFIG || {};
  const isLocal =
    location.protocol === "file:" ||
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1" ||
    location.hostname === "";

  const isValidPixelId = /^\d{10,20}$/.test(String(cfg.pixelId || "").trim());
  const eventLog = (window.__SMOKE_TEST_EVENTS__ = []);

  // 1. Meta Pixel 초기화 또는 로컬 QA 가드
  function initPixel() {
    if (isLocal || !isValidPixelId) {
      window.fbq = function (action, eventName, params) {
        const entry = { action, eventName, params: params || {}, localGuard: true, ts: Date.now() };
        eventLog.push(entry);
        console.info("[SmokeTest QA] Meta Pixel blocked in local/test mode:", entry);
      };
      if (!isLocal && !isValidPixelId) {
        console.warn("[SmokeTest] 유효한 Meta Pixel ID가 설정되지 않았습니다.");
      }
      window.fbq("init", cfg.pixelId || "TEST_MODE");
      window.fbq("track", "PageView");
      return;
    }

    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = !0;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = !0;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

    window.fbq("init", String(cfg.pixelId).trim());
    window.fbq("track", "PageView");
    eventLog.push({ action: "track", eventName: "PageView", localGuard: false, ts: Date.now() });
  }

  function trackStandardEvent(eventName, params) {
    if (typeof window.fbq === "function") {
      window.fbq("track", eventName, params || {});
      if (!isLocal && isValidPixelId) {
        eventLog.push({ action: "track", eventName, params: params || {}, localGuard: false, ts: Date.now() });
      }
    }
  }

  // 2. ViewContent (스크롤 50% 도달 시 세션당 1회)
  function initViewContentTracker() {
    const key = "st_vc_fired";
    if (sessionStorage.getItem(key)) return;

    function onScroll() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const ratio = window.scrollY / scrollable;
      if (ratio >= 0.5) {
        sessionStorage.setItem(key, "1");
        trackStandardEvent("ViewContent", { content_name: document.title });
        window.removeEventListener("scroll", onScroll);
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // 3. UTM 및 fbclid 자동 캡처 (새로고침 유지)
  const ATTRIBUTION_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"];

  function captureAttribution() {
    const params = new URLSearchParams(window.location.search);
    const saved = {};
    ATTRIBUTION_KEYS.forEach(function (k) {
      const val = params.get(k) || sessionStorage.getItem("st_" + k) || "";
      if (val) {
        sessionStorage.setItem("st_" + k, val);
        saved[k] = val;
      }
    });
    return saved;
  }

  // 4. Web3Forms 제출 + 성공 콜백 내 단일 전환 발화
  function initFormHandler(attribution) {
    const form = document.getElementById("smoke-test-form");
    if (!form) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    const statusBox = document.getElementById("form-error-msg");
    const postSubmitBox = document.getElementById("post-submit-box");
    const loadedAt = Date.now();
    let isSubmitting = false;
    let hasConverted = false;

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (isSubmitting || hasConverted) return;

      // 허니팟 검사
      const botcheck = form.querySelector('input[name="botcheck"]');
      if (botcheck && botcheck.checked) return;

      // 2초 타임 트랩 (로컬 QA 환경 제외)
      if (!isLocal && Date.now() - loadedAt < 2000) return;

      // 개인정보 동의 검사
      const consent = form.querySelector('input[name="privacy_consent"]');
      if (consent && !consent.checked) {
        if (statusBox) {
          statusBox.textContent = "개인정보 수집 및 이용에 동의해주세요.";
          statusBox.classList.remove("hidden");
        }
        return;
      }

      const accessKey = String(cfg.web3formsKey || "").trim();
      if (!accessKey || accessKey.startsWith("YOUR_")) {
        if (statusBox) {
          statusBox.textContent = "폼 연동 키가 아직 설정되지 않았습니다.";
          statusBox.classList.remove("hidden");
        }
        return;
      }

      isSubmitting = true;
      if (statusBox) statusBox.classList.add("hidden");
      const originalLabel = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "신청 처리 중...";
      }

      const formData = new FormData(form);
      formData.set("access_key", accessKey);
      formData.set("subject", "[스모크테스트 리드] " + document.title);
      formData.set("page_url", window.location.href);
      ATTRIBUTION_KEYS.forEach(function (k) {
        const fallback = k === "utm_source" ? "direct" : "-";
        formData.set(k, attribution[k] || fallback);
      });

      try {
        // 로컬 파일 환경 QA 시 실제 Web3Forms 테스트 호출 허용 (키가 있을 때)
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: formData,
          headers: { Accept: "application/json" }
        });
        const data = await response.json();

        if (response.ok && data && data.success === true) {
          hasConverted = true;
          const targetEvent = cfg.targetEvent === "InitiateCheckout" ? "InitiateCheckout" : "Lead";
          trackStandardEvent(targetEvent, {
            content_name: document.title,
            utm_content: attribution.utm_content || "direct"
          });

          form.classList.add("hidden");
          if (postSubmitBox) {
            postSubmitBox.classList.remove("hidden");
            postSubmitBox.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        } else {
          throw new Error((data && data.message) || "전송에 실패했습니다.");
        }
      } catch (err) {
        if (statusBox) {
          statusBox.textContent = "일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
          statusBox.classList.remove("hidden");
        }
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
        isSubmitting = false;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    const attribution = captureAttribution();
    initPixel();
    initViewContentTracker();
    initFormHandler(attribution);
  });
})();
