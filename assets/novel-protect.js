/* ============================================================
   长篇正文保护脚本
   ------------------------------------------------------------
   说明（请如实告知读者）：
   网页前端无法 100% 阻止系统级截屏（如手机物理按键、系统截图工具），
   但本脚本尽量做到：禁用右键/选择/复制/拖拽/打印/开发工具快捷键、
   检测开发者工具并在打开时隐藏正文、叠加身份水印以形成威慑与追溯。
   真正的强保护需要服务端按权限动态下发与 DRM，纯静态站点做不到。
   ============================================================ */
(function () {
  "use strict";
  if (!document.body.classList.contains("protected")) return;

  var toast = document.getElementById("protectToast");
  var toastTimer = null;
  function warn(msg) {
    if (!toast) return;
    toast.textContent = msg || "本篇受保护，请勿复制或截屏。";
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }

  /* ---------- 1. 屏蔽右键菜单 ---------- */
  document.addEventListener("contextmenu", function (e) {
    e.preventDefault();
    warn("已禁用右键菜单");
  }, false);

  /* ---------- 2. 屏蔽复制 / 剪切 / 粘贴 ---------- */
  ["copy", "cut", "paste"].forEach(function (evt) {
    document.addEventListener(evt, function (e) {
      e.preventDefault();
      if (evt !== "paste") warn("已禁止复制正文");
    }, false);
  });

  /* ---------- 3. 屏蔽选择（含鼠标拖拽选字）---------- */
  document.addEventListener("selectstart", function (e) {
    e.preventDefault();
  }, false);
  document.addEventListener("mousedown", function (e) {
    if (e.button === 0 && e.target.closest(".protected-text")) {
      // 不主动阻止点击翻页等交互，仅靠 CSS user-select 防选字
    }
  }, false);

  /* ---------- 4. 屏蔽拖拽 ---------- */
  document.addEventListener("dragstart", function (e) {
    e.preventDefault();
    warn("已禁止拖拽");
  }, false);
  document.addEventListener("drop", function (e) {
    e.preventDefault();
  }, false);

  /* ---------- 5. 拦截快捷键 ---------- */
  document.addEventListener("keydown", function (e) {
    var key = (e.key || "").toLowerCase();
    var ctrl = e.ctrlKey || e.metaKey;
    var shift = e.shiftKey;

    // F12 / 开发工具 / 查看源码 / 保存 / 打印 / 复制剪切粘贴全选 / 搜索源码等
    var blocked =
      key === "f12" ||
      (ctrl && shift && ["i", "j", "c", "k", "u", "o", "s"].indexOf(key) > -1) ||
      (ctrl && ["c", "x", "v", "a", "s", "p", "u"].indexOf(key) > -1) ||
      (shift && key === "f10") ||
      key === "printscreen"; // 部分浏览器可拦截

    if (blocked) {
      e.preventDefault();
      e.stopPropagation();
      warn("该快捷键已被禁用");
    }
  }, false);

  /* ---------- 6. 检测开发者工具 ---------- */
  // 方法一：利用 debugger 断点计时（窗口失焦式检测）
  var devtoolsOpen = false;
  function checkByDebugger() {
    var t0 = performance.now();
    // eslint-disable-next-line no-debugger
    debugger;
    var t1 = performance.now();
    if (t1 - t0 > 100) setDevtools(true);
  }
  // 方法二：窗口内外尺寸差
  function checkBySize() {
    var wDiff = window.outerWidth - window.innerWidth;
    var hDiff = window.outerHeight - window.innerHeight;
    if (wDiff > 160 || hDiff > 160) setDevtools(true);
  }
  function setDevtools(on) {
    if (devtoolsOpen === on) return;
    devtoolsOpen = on;
    document.body.classList.toggle("devtools-open", on);
    if (on) warn("检测到开发者工具，正文已隐藏");
  }
  setInterval(checkBySize, 1000);
  // debugger 检测较激进，可能干扰正常阅读，默认关闭；需要时取消下一行注释
  // setInterval(checkByDebugger, 2000);

  /* ---------- 7. 页面失焦/切后台时模糊（降低截屏可读性）---------- */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) document.body.classList.add("suspicious");
    else document.body.classList.remove("suspicious");
  }, false);
  window.addEventListener("blur", function () { document.body.classList.add("suspicious"); });
  window.addEventListener("focus", function () { document.body.classList.remove("suspicious"); });

  /* ---------- 8. 平铺水印 ---------- */
  function buildWatermark() {
    var old = document.getElementById("novel-watermark");
    if (old) old.remove();
    var box = document.createElement("div");
    box.id = "novel-watermark";
    var label = "祝梦安 · 《昼梦》 · 原创内容 禁止转载";
    var gw = 260, gh = 150;
    var cols = Math.ceil(window.innerWidth / gw) + 2;
    var rows = Math.ceil(window.innerHeight / gh) + 2;
    var frag = document.createDocumentFragment();
    for (var r = -1; r < rows; r++) {
      for (var c = -1; c < cols; c++) {
        var s = document.createElement("span");
        s.className = "wm-item";
        s.textContent = label;
        s.style.left = (c * gw + (r % 2) * (gw / 2)) + "px";
        s.style.top = (r * gh) + "px";
        frag.appendChild(s);
      }
    }
    box.appendChild(frag);
    document.body.appendChild(box);
  }
  buildWatermark();
  var rz = null;
  window.addEventListener("resize", function () {
    clearTimeout(rz);
    rz = setTimeout(buildWatermark, 200);
  });

  /* ---------- 9. 提示：进入页面时告知保护状态 ---------- */
  setTimeout(function () { warn("本篇受保护 · 禁止复制与截屏，感谢理解"); }, 600);
})();
