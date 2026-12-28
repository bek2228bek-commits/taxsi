/* iPhone (va boshqa telefonlar) uchun veb-ilova: Safari'da «На экран «Домой»» bilan o'rnatiladi.
   ilova.html da kirilgandan keyin sahifalar shu fayl orqali Android ilovadagidek ishlaydi.
   Telegram ichida va Android ilovada bu fayl hech narsa qilmaydi. (build.py yasaydi: pwa_prelude.js + shim.js) */
(function () {
  if (window.TaxiApp || window.__taxiShim) return;               // Android ilova o'zi bor
  var W = window.Telegram && window.Telegram.WebApp;
  if (W && (W.initData || (W.platform && W.platform !== "unknown"))) return;  // Telegram ichida
  var tok = "", me = {};
  try { tok = localStorage.getItem("taksi_token") || ""; me = JSON.parse(localStorage.getItem("taksi_me") || "{}"); } catch (e) {}
  if (!tok) return;                                                // kirmagan oddiy brauzer
  var API = "https://178-218-206-111.sslip.io";
  function home() { location.href = new URL("ilova.html", location.href).href; }
  function post(path, body) {
    return fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json", "X-Init-Data": "app1." + tok },
      body: JSON.stringify(body || {}) }).then(function (r) { return r.json(); });
  }
  window.TaxiApp = {
    initData: function () { return "app1." + tok; },
    user: function () { return JSON.stringify({ id: me.uid || 0, first_name: me.name || "" }); },
    info: function () { return JSON.stringify({ app: 1, ver: "iPhone 1.0", name: me.name || "", role: me.role || "",
      bot: me.bot || "", office: me.office || "" }); },
    sendData: function (d) {
      post("/api/pg/send", { data: String(d) }).then(function (j) {
        alert(j.ok ? "✅ Yuborildi. Bot javobini Telegramda ko'rasiz." : "⚠️ " + (j.error || "Xatolik"));
        if (j.ok) home();
      }).catch(function () { alert("⚠️ Internet bilan aloqa yo'q"); });
    },
    openLink: function (u) { if (/^tel:/.test(u)) location.href = u; else window.open(u, "_blank"); },
    haptic: function () { try { if (navigator.vibrate) navigator.vibrate(15); } catch (e) {} },
    close: home,
    refresh: home,
    logout: function () {
      post("/api/app/logout").catch(function () {});
      try { localStorage.removeItem("taksi_token"); localStorage.removeItem("taksi_me"); } catch (e) {}
      setTimeout(home, 150);
    }
  };
/* Ilova ichida Telegram.WebApp o'rnini bosadi (telegram-web-app.js o'rniga beriladi). */
(function () {
  var A = window.TaxiApp;
  if (!A) return;
  function noop() {}
  function ret() { return tg; }
  var user = {};
  try { user = JSON.parse(A.user()); } catch (e) {}
  var info = {};
  try { info = JSON.parse(A.info ? A.info() : "{}"); } catch (e) {}
  var events = {};
  function fire(n) { (events[n] || []).slice().forEach(function (f) { try { f(); } catch (e) {} }); }

  var mb = {
    text: "", color: "#f7c51e", textColor: "#111111", isVisible: false, isActive: true, isProgressVisible: false,
    _cb: [], _el: null,
    _ensure: function () {
      if (this._el || !document.body) return;
      var b = document.createElement("button");
      b.type = "button";
      b.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;display:none;" +
        "border:0;border-radius:14px;padding:16px;font:800 17px/1.2 -apple-system,Roboto,Arial,sans-serif;" +
        "background:#f7c51e;color:#111;box-shadow:0 6px 24px rgba(0,0,0,.45)";
      var self = this;
      b.addEventListener("click", function () {
        if (!self.isActive) return;
        self._cb.slice().forEach(function (f) { try { f(); } catch (e) {} });
        fire("mainButtonClicked");
      });
      document.body.appendChild(b);
      this._el = b;
    },
    _draw: function () {
      this._ensure();
      if (!this._el) return;
      this._el.textContent = this.text;
      this._el.style.background = this.color;
      this._el.style.color = this.textColor;
      this._el.style.opacity = this.isActive ? "1" : ".5";
      this._el.style.display = this.isVisible ? "block" : "none";
      document.body.style.paddingBottom = this.isVisible ? "84px" : "";
    },
    setText: function (t) { this.text = String(t); this._draw(); return this; },
    show: function () { this.isVisible = true; this._draw(); return this; },
    hide: function () { this.isVisible = false; this._draw(); return this; },
    enable: function () { this.isActive = true; this._draw(); return this; },
    disable: function () { this.isActive = false; this._draw(); return this; },
    showProgress: function () { this.isProgressVisible = true; return this; },
    hideProgress: function () { this.isProgressVisible = false; return this; },
    onClick: function (f) { if (typeof f === "function") this._cb.push(f); return this; },
    offClick: function (f) { this._cb = this._cb.filter(function (x) { return x !== f; }); return this; },
    setParams: function (p) {
      p = p || {};
      if (p.text != null) this.text = String(p.text);
      if (p.color) this.color = p.color;
      if (p.text_color) this.textColor = p.text_color;
      if (p.is_visible != null) this.isVisible = !!p.is_visible;
      if (p.is_active != null) this.isActive = !!p.is_active;
      this._draw();
      return this;
    }
  };
  var btn = { isVisible: false, show: ret, hide: ret, onClick: ret, offClick: ret, setText: ret, setParams: ret };

  var tg = {
    initData: A.initData(),
    initDataUnsafe: { user: user, auth_date: Math.floor(Date.now() / 1000) },
    version: "7.0",
    platform: "android_app",
    colorScheme: "dark",
    themeParams: { bg_color: "#0b0d12", text_color: "#f3f4f6", hint_color: "#9aa1ad", button_color: "#f7c51e",
      button_text_color: "#111111", secondary_bg_color: "#161a22" },
    isExpanded: true,
    isFullscreen: false,
    viewportHeight: window.innerHeight,
    viewportStableHeight: window.innerHeight,
    headerColor: "#0b0d12",
    backgroundColor: "#0b0d12",
    isClosingConfirmationEnabled: false,
    isVerticalSwipesEnabled: true,
    safeAreaInset: { top: 0, bottom: 0, left: 0, right: 0 },
    contentSafeAreaInset: { top: 0, bottom: 0, left: 0, right: 0 },
    MainButton: mb,
    SecondaryButton: btn,
    BackButton: btn,
    SettingsButton: btn,
    HapticFeedback: {
      impactOccurred: function () { A.haptic(); return this; },
      notificationOccurred: function () { A.haptic(); return this; },
      selectionChanged: function () { A.haptic(); return this; }
    },
    CloudStorage: {
      setItem: function (k, v, cb) { try { localStorage.setItem("cs_" + k, v); cb && cb(null, true); } catch (e) { cb && cb(e); } },
      getItem: function (k, cb) { var v = null; try { v = localStorage.getItem("cs_" + k); } catch (e) {} cb && cb(null, v == null ? "" : v); },
      removeItem: function (k, cb) { try { localStorage.removeItem("cs_" + k); } catch (e) {} cb && cb(null, true); },
      getKeys: function (cb) { cb && cb(null, []); }
    },
    isVersionAtLeast: function (v) { return parseFloat(v) <= 7.0; },
    ready: noop,
    expand: noop,
    close: function () { A.close(); },
    sendData: function (d) { A.sendData(String(d == null ? "" : d)); },
    openLink: function (u) { A.openLink(String(u)); },
    openTelegramLink: function (u) { A.openLink(String(u)); },
    showAlert: function (m, cb) { alert(String(m)); if (cb) cb(); },
    showConfirm: function (m, cb) { var r = confirm(String(m)); if (cb) cb(r); },
    showPopup: function (p, cb) {
      p = p || {};
      var bs = p.buttons || [{ id: "ok", type: "ok" }];
      var r = confirm((p.title ? p.title + "\n\n" : "") + (p.message || ""));
      var pick = null;
      if (r) { for (var i = 0; i < bs.length; i++) { if (bs[i].type !== "cancel" && bs[i].type !== "close") { pick = bs[i].id || ""; break; } } }
      if (cb) cb(pick);
    },
    onEvent: function (n, f) { (events[n] = events[n] || []).push(f); },
    offEvent: function (n, f) { events[n] = (events[n] || []).filter(function (x) { return x !== f; }); },
    setHeaderColor: noop, setBackgroundColor: noop, setBottomBarColor: noop,
    enableClosingConfirmation: noop, disableClosingConfirmation: noop,
    enableVerticalSwipes: noop, disableVerticalSwipes: noop,
    requestFullscreen: noop, exitFullscreen: noop, lockOrientation: noop, unlockOrientation: noop,
    requestWriteAccess: function (cb) { if (cb) cb(false); },
    requestContact: function (cb) { if (cb) cb(false); },
    readTextFromClipboard: function (cb) { if (cb) cb(null); },
    switchInlineQuery: noop, shareToStory: noop, openInvoice: noop, showScanQrPopup: noop, closeScanQrPopup: noop,
    // faqat ilovada: «👤 Profil» bo'limi uchun
    TaxiApp: {
      info: info,
      refresh: function () { A.refresh(); },
      logout: function () { A.logout(); },
      openBot: function () { if (info.bot) A.openLink("https://t.me/" + info.bot); },
      callOffice: function () { if (info.office) A.openLink("tel:" + String(info.office).replace(/[^0-9+]/g, "")); }
    }
  };
  window.addEventListener("resize", function () {
    tg.viewportHeight = tg.viewportStableHeight = window.innerHeight;
    fire("viewportChanged");
  });
  // O'z «Profil» bo'limi bo'lmagan sahifalarga (safar, Nazorat markazi) kichik ☰ menyu qo'shamiz
  function appMenu() {
    if (document.querySelector('meta[name="taxi-profile"]') || !document.body) return;
    var b = document.createElement("button");
    b.type = "button"; b.textContent = "☰";
    b.style.cssText = "position:fixed;top:10px;right:10px;z-index:2147483001;width:42px;height:42px;border-radius:50%;" +
      "border:1px solid #2a303c;background:rgba(22,26,34,.92);color:#f3f4f6;font-size:20px";
    b.onclick = function () {
      var m = document.createElement("div");
      m.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:2147483002;display:flex;align-items:flex-end;justify-content:center";
      var box = document.createElement("div");
      box.style.cssText = "width:100%;max-width:560px;background:#161a22;color:#f3f4f6;border-radius:22px 22px 0 0;padding:16px 14px 22px;" +
        "font:16px -apple-system,Roboto,Arial,sans-serif";
      var h = document.createElement("div"); h.style.cssText = "font-weight:800;font-size:18px;margin:2px 4px 12px";
      h.textContent = "👤 " + (info.name || "Profil"); box.appendChild(h);
      function item(t, f, red) {
        var x = document.createElement("button"); x.type = "button"; x.textContent = t;
        x.style.cssText = "display:block;width:100%;margin-top:8px;padding:14px;border-radius:14px;border:1px solid #2a303c;" +
          "background:#1f242e;color:" + (red ? "#ff4d4f" : "#f3f4f6") + ";font:700 16px -apple-system,Roboto,Arial,sans-serif;text-align:left";
        x.onclick = function () { m.remove(); f(); }; box.appendChild(x);
      }
      if (info.bot) item("🤖 Telegram botni ochish", tg.TaxiApp.openBot);
      if (info.office) item("📞 Ofisga qo'ng'iroq: " + info.office, tg.TaxiApp.callOffice);
      item("🔄 Yangilash", tg.TaxiApp.refresh);
      item("🚪 Chiqish", function () { if (confirm("Ilovadan chiqasizmi? Keyin yana kod bilan kirasiz.")) tg.TaxiApp.logout(); }, true);
      m.onclick = function (e) { if (e.target === m) m.remove(); };
      m.appendChild(box); document.body.appendChild(m);
    };
    document.body.appendChild(b);
  }
  if (info.app) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", appMenu); else appMenu();
  }
  window.Telegram = {
    WebApp: tg,
    WebView: { initParams: {}, isIframe: false, postEvent: noop, receiveEvent: noop, onEvent: noop, offEvent: noop },
    Utils: {}
  };
})();

})();
