// 홈 화면 설치 안내 (처음 한 번만, 설정 창에서 다시 볼 수 있음).
// 안드로이드 크롬·삼성 인터넷·PC 크롬/엣지: 브라우저 설치 창을 [설치하기] 단추로 띄움 (beforeinstallprompt)
// 아이폰 사파리·크롬: 설치 창을 띄울 수 없어서 공유 → 홈 화면에 추가 안내
// 카톡 등 앱 안 브라우저: 설치가 안 되므로 사파리·크롬으로 열라고 안내
(() => {
  const KEY = "ekd5-install-shown";
  const ua = navigator.userAgent;
  const standalone = matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || navigator.standalone === true;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const inApp = /KAKAOTALK|Instagram|FBAN|FBAV|FB_IAB|NAVER\(inapp|Line\/|DaumApps|everytimeApp|; wv\)/i.test(ua);
  const iosOther = ios && /CriOS|FxiOS|EdgiOS/.test(ua);
  const mobile = ios || android || matchMedia("(pointer: coarse)").matches;
  let deferred = null;
  const get = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };

  window.ekd5Install = { open: null, isOpen: false, standalone };

  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e;
    // 이미 안내가 떠 있으면 [설치하기] 단추로 바꿔 줌
    if (window.ekd5Install.isOpen) render();
  });
  addEventListener("appinstalled", () => { set(KEY, "1"); close(); });

  let panel, body, actions;
  function el(tag, attrs, html) {
    const n = document.createElement(tag);
    Object.assign(n, attrs || {});
    if (html != null) n.innerHTML = html;
    return n;
  }
  function build() {
    if (panel) return;
    panel = el("div", { id: "installPanel" });
    const box = el("div", { className: "installBox" });
    box.appendChild(el("div", { className: "installTitle" }, "📲 安裝至主畫面"));
    body = el("div", { className: "installBody" });
    actions = el("div", { className: "installActions" });
    box.appendChild(body);
    box.appendChild(actions);
    panel.appendChild(box);
    document.body.appendChild(panel);
    // 게임 화면으로 눌림이 넘어가지 않게
    for (const t of ["pointerdown", "pointerup", "touchstart", "touchend", "click"]) panel.addEventListener(t, (e) => e.stopPropagation());
  }
  function button(label, primary, fn) {
    const b = el("button", { className: primary ? "installBtn primary" : "installBtn" }, label);
    b.addEventListener("click", fn);
    actions.appendChild(b);
  }
  const why = "<p>安裝至主畫面後，可省去網址列並以全螢幕啟動遊戲。</p>";
  function render() {
    build();
    actions.innerHTML = "";
    panel.querySelectorAll(".installArrow").forEach((a) => a.remove());
    if (inApp) {
      body.innerHTML = why +
        "<p>目前使用應用程式內建瀏覽器，無法安裝。</p>" +
        "<ol><li>點擊畫面角落的 <b>⋮</b> 或 <b>…</b> 選單</li>" +
        `<li><b>${ios ? "以 Safari 開啟" : "以其他瀏覽器開啟"}</b>後</li>` +
        "<li>再於新開啟的瀏覽器依照指示操作。</li></ol>" +
        "<p class='installNote'>若新瀏覽器要求密碼，請用原本的連結重新開啟。</p>";
    } else if (deferred) {
      body.innerHTML = why + "<p>點擊下方「安裝」，並在系統提示中再次確認。</p>";
      button("安裝", true, async () => {
        const d = deferred;
        deferred = null;
        if (!d) return;
        d.prompt();
        try { const r = await d.userChoice; if (r && r.outcome === "accepted") close(); else render(); } catch (_) { render(); }
      });
    } else if (ios && !iosOther) {
      body.innerHTML = why +
        "<ol><li>Safari <b>下方</b>（或網址列旁）的<b>分享按鈕</b> <span class='installIcon'>⬆︎</span>，然後<br><span class='installNote'>若找不到，請查看 <b>···</b> 選單</span></li>" +
        "<li>向上捲動清單並點擊<b>加入主畫面</b>，然後</li>" +
        "<li>點擊右上角的<b>加入</b>。</li></ol>";
      panel.appendChild(el("div", { className: "installArrow bottom" }, "⬇︎"));
    } else if (ios) {
      body.innerHTML = why +
        "<ol><li>網址列<b>右上角</b>的<b>分享按鈕</b> <span class='installIcon'>⬆︎</span>，然後</li>" +
        "<li>點擊<b>加入主畫面</b>，然後</li>" +
        "<li>點擊右上角的<b>加入</b>。</li></ol>" +
        "<p class='installNote'>若選單沒有此選項，請改用 Safari 開啟。</p>";
      panel.appendChild(el("div", { className: "installArrow top" }, "⬆︎"));
    } else {
      body.innerHTML = why +
        "<ol><li>點擊瀏覽器右上角的 <b>⋮</b> 選單，然後</li>" +
        "<li>點擊<b>安裝應用程式</b>或<b>加入主畫面</b>。</li></ol>";
    }
    button(deferred && !inApp ? "稍後" : "確定", false, close);
    panel.style.display = "flex";
    window.ekd5Install.isOpen = true;
  }
  function close() {
    if (panel) panel.style.display = "none";
    window.ekd5Install.isOpen = false;
  }
  window.ekd5Install.open = render;

  // 처음 접속 때 한 번만 (이미 설치된 앱으로 열었으면 띄우지 않음)
  if (standalone || get(KEY)) return;
  addEventListener("load", () => {
    // 안드로이드·PC 는 설치 창 신호를 조금 기다림. PC 는 신호가 없으면 안내하지 않음
    setTimeout(() => {
      if (get(KEY) || standalone) return;
      if (!mobile && !deferred) return;
      set(KEY, "1");
      render();
    }, ios ? 1200 : 3000);
  });
})();
