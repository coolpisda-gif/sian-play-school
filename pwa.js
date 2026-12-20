'use strict';

/* ============================================================
   PWA — 오프라인 캐시 등록 + 상단 [업데이트] 버튼
   · GitHub Pages/로컬 http(s): Service Worker 등록
   · file:// 또는 SW 미지원: 안전하게 안내 토스트만 표시
   ============================================================ */
(function () {
  /* GitHub Pages(*.github.io) 에서만 manifest 링크를 붙입니다.
     Pickle 미니앱 폴더에는 webmanifest 형식이 업로드되지 않으므로,
     미니앱 안에서는 불필요한 manifest 요청이 생기지 않게 합니다. */
  try {
    if (window.location.protocol === 'https:' && /\.github\.io$/i.test(window.location.hostname)) {
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = 'manifest.webmanifest';
      document.head.appendChild(link);
    }
  } catch (e) {}

  let swReg = null;
  let toastTimer = 0;
  let pendingReload = false;
  let reloaded = false;

  function toast(message, ms, sticky) {
    const el = document.getElementById('pwaToast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = 0;
    if (!sticky) {
      toastTimer = setTimeout(() => {
        el.classList.remove('show');
        setTimeout(() => { if (!el.classList.contains('show')) el.hidden = true; }, 220);
      }, ms || 2400);
    }
  }

  function isHttp() {
    return window.location.protocol === 'http:' || window.location.protocol === 'https:';
  }

  function reloadOnce() {
    if (reloaded) return;
    reloaded = true;
    try { window.location.reload(); } catch (e) {}
  }

  function activateWaiting(reg) {
    if (!reg || !reg.waiting) return;
    toast('새 버전으로 업데이트하고 있어요...', 0, true);
    pendingReload = true;
    try {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (pendingReload) { pendingReload = false; reloadOnce(); }
      }, { once: true });
    } catch (e) {}
    try { reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}
    setTimeout(reloadOnce, 1800);
  }

  async function onUpdateClick() {
    try { if (typeof sfx !== 'undefined' && sfx.tap) sfx.tap(); } catch (e) {}

    if (!isHttp()) {
      toast('지금은 오프라인 파일로 열려 있어요. 항상 이 파일 그대로 최신이에요!', 3000);
      return;
    }
    if (!('serviceWorker' in navigator)) {
      toast('이 환경에서는 업데이트 확인을 지원하지 않아요. 최신 버전으로 열려 있어요!', 3000);
      return;
    }
    try {
      let reg = swReg;
      if (!reg) {
        try { reg = await navigator.serviceWorker.getRegistration('./'); } catch (e) {}
      }
      if (!reg) {
        toast('업데이트를 준비하고 있어요. 잠시 뒤 다시 눌러 주세요!', 2800);
        try { await registerServiceWorker(); } catch (e) {}
        return;
      }
      swReg = reg;
      if (reg.waiting) { activateWaiting(reg); return; }

      toast('새 버전이 있는지 확인하고 있어요...', 0, true);
      try {
        const p = reg.update();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        await Promise.race([p, new Promise((res) => setTimeout(res, 3500))]);
      } catch (e) {}

      if (reg.waiting) { activateWaiting(reg); return; }

      const installing = reg.installing;
      if (installing) {
        await new Promise((resolve) => {
          let done = false;
          const finish = () => { if (done) return; done = true; resolve(); };
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' || installing.state === 'activated' || installing.state === 'redundant') finish();
          });
          setTimeout(finish, 2600);
        });
        if (reg.waiting) { activateWaiting(reg); return; }
      }

      toast('이미 최신 버전이에요!', 2400);
    } catch (e) {
      toast('인터넷에 연결되면 업데이트를 확인할 수 있어요!', 3000);
    }
  }

  async function registerServiceWorker() {
    if (!isHttp() || !('serviceWorker' in navigator)) return null;
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
      swReg = reg;
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (nw) nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            // 새 버전이 준비됨 — 자동 새로고침하지 않고 업데이트 버튼으로 선택하게 둡니다.
          }
        });
      });
      return reg;
    } catch (e) {
      return null;
    }
  }

  function initPwa() {
    const btn = document.getElementById('updateBtn');
    if (btn) {
      if (typeof onFastTap === 'function') onFastTap(btn, onUpdateClick);
      else btn.addEventListener('click', onUpdateClick);
    }
    registerServiceWorker();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initPwa);
  else initPwa();

  // 테스트/디버깅에서 확인할 수 있는 최소 핸들
  window.__pwa = {
    get reg() { return swReg; },
    checkUpdate: onUpdateClick,
    toast: toast
  };
})();
